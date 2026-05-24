"use server";

import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { AccessType, ShareType } from "../../../generated/prisma/client";
import { getSessionUserId } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

type ShareLinkState = {
  token: string;
  accessKey: string;
};

function hashAccessKey(accessKey: string) {
  return crypto.createHash("sha256").update(accessKey).digest("hex");
}

export async function createShareLink(
  noteId: number,
  _prevState: ShareLinkState,
  formData: FormData
): Promise<ShareLinkState> {
  const userId = await getSessionUserId();

  if (!userId) redirect("/login");

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    select: { createdBy: true },
  });

  if (!note) throw new Error("Note not found");
  if (note.createdBy !== userId) {
    throw new Error("You are not allowed to share this note");
  }

  const rawShareType = String(formData.get("shareType") || "ONE_TIME");
  const rawAccessType = String(formData.get("accessType") || "PASSWORD_PROTECTED");

  const shareType =
    rawShareType === "TIME_BASED" ? ShareType.TIME_BASED : ShareType.ONE_TIME;

  const accessType =
    rawAccessType === "PUBLIC"
      ? AccessType.PUBLIC
      : AccessType.PASSWORD_PROTECTED;

  const expiryDate = String(formData.get("expiryDate") || "");
  const expiryTime = String(formData.get("expiryTime") || "");

  const token = crypto.randomUUID();

  const accessKey =
    accessType === AccessType.PASSWORD_PROTECTED
      ? crypto.randomBytes(6).toString("hex").toUpperCase()
      : "";

  const accessKeyHash =
    accessType === AccessType.PASSWORD_PROTECTED
      ? hashAccessKey(accessKey)
      : null;

  const expiresAt =
    shareType === ShareType.TIME_BASED && expiryDate && expiryTime
      ? new Date(`${expiryDate}T${expiryTime}`)
      : null;

  await prisma.shareLink.create({
    data: {
      noteId,
      token,
      shareType,
      accessType,
      accessKeyHash,
      expiresAt,
      revoked: false,
      usedAt: null,
      viewCount: 0,
    },
  });

  revalidatePath(`/notes/${noteId}`);

  return {
    token,
    accessKey,
  };
}

export async function unlockPasswordShareLink(
  token: string,
  formData: FormData
): Promise<void> {
  const password = String(formData.get("password") || "").trim();

  const link = await prisma.shareLink.findUnique({
    where: { token },
  });

  if (!link) redirect(`/share/${token}?error=invalid-link`);
  if (link.revoked) redirect(`/share/${token}?error=revoked`);
  if (link.expiresAt && link.expiresAt <= new Date()) {
    redirect(`/share/${token}?error=expired`);
  }

  if (link.shareType === ShareType.ONE_TIME && link.usedAt) {
    redirect(`/share/${token}?error=used`);
  }

  const passwordHash = hashAccessKey(password);

  if (!link.accessKeyHash || link.accessKeyHash !== passwordHash) {
    redirect(`/share/${token}?error=wrong-password`);
  }

  const now = new Date();

  const result = await prisma.shareLink.updateMany({
    where: {
      id: link.id,
      revoked: false,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      ...(link.shareType === ShareType.ONE_TIME ? { usedAt: null } : {}),
    },
    data: {
      ...(link.shareType === ShareType.ONE_TIME ? { usedAt: now } : {}),
      viewCount: {
        increment: 1,
      },
    },
  });

  if (result.count !== 1) {
    redirect(`/share/${token}?error=used`);
  }

  const cookieStore = await cookies();

  cookieStore.set(`share_access_${token}`, "true", {
    httpOnly: true,
    sameSite: "lax",
    path: `/share/${token}`,
    maxAge: 60 * 30,
  });

  redirect(`/share/${token}`);
}