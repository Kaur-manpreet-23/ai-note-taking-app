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
  error?: string | null;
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

  // Explicit check ensures PUBLIC never receives or expects a password
  const isPasswordProtected = accessType === AccessType.PASSWORD_PROTECTED;

  const accessKey = isPasswordProtected
    ? crypto.randomBytes(6).toString("hex").toUpperCase()
    : "";

  const accessKeyHash = isPasswordProtected ? hashAccessKey(accessKey) : null;

  // FIXED: Parse date cleanly to UTC standard formatting to eliminate the image_575d7e.png hydration gap
  let expiresAt: Date | null = null;
  if (shareType === ShareType.TIME_BASED && expiryDate && expiryTime) {
    expiresAt = new Date(`${expiryDate}T${expiryTime}:00Z`);
  }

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

/**
 * Validates and increments views for password protected links
 */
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
  if (link.accessType === AccessType.PUBLIC) redirect(`/share/${token}`); // Bypass for public links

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

  // Lock and update link metrics safely
  const result = await prisma.shareLink.updateMany({
    where: {
      id: link.id,
      revoked: false,
      accessType: AccessType.PASSWORD_PROTECTED,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      ...(link.shareType === ShareType.ONE_TIME ? { usedAt: null } : {}),
    },
    data: {
      ...(link.shareType === ShareType.ONE_TIME ? { usedAt: now } : {}),
      viewCount: { increment: 1 },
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

/**
 * FIXED: Explicit handler for processing public links on load safely.
 * This prevents React StrictMode double rendering from consuming a ONE_TIME link on page mount.
 */
export async function accessPublicShareLink(token: string): Promise<boolean> {
  const link = await prisma.shareLink.findUnique({
    where: { token },
  });

  if (!link || link.revoked || link.accessType !== AccessType.PUBLIC) {
    return false;
  }

  const now = new Date();
  if (link.expiresAt && link.expiresAt <= now) {
    return false;
  }

  if (link.shareType === ShareType.ONE_TIME && link.usedAt) {
    return false;
  }

  try {
    const result = await prisma.shareLink.updateMany({
      where: {
        id: link.id,
        revoked: false,
        accessType: AccessType.PUBLIC,
        ...(link.shareType === ShareType.ONE_TIME ? { usedAt: null } : {}),
      },
      data: {
        ...(link.shareType === ShareType.ONE_TIME ? { usedAt: now } : {}),
        viewCount: { increment: 1 },
      },
    });

    return result.count === 1;
  } catch {
    return false;
  }
}