"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getSessionUserId } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

export async function updateNote(
  noteId: number,
  formData: FormData
): Promise<void> {
  const userId = await getSessionUserId();

  if (!userId) {
    redirect("/login");
  }

  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();

  if (!title || !content) {
    throw new Error("Title and content are required");
  }

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    select: { createdBy: true },
  });

  if (!note) {
    throw new Error("Note not found");
  }

  if (note.createdBy !== userId) {
    throw new Error("You are not allowed to update this note");
  }

  await prisma.note.update({
    where: { id: noteId },
    data: {
      title,
      content,
    },
  });

  revalidatePath(`/notes/${noteId}`);
}

export async function toggleLatestShareLinkStatus(
  noteId: number
): Promise<void> {
  const userId = await getSessionUserId();

  if (!userId) {
    redirect("/login");
  }

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    select: { createdBy: true },
  });

  if (!note) {
    throw new Error("Note not found");
  }

  if (note.createdBy !== userId) {
    throw new Error("You are not allowed to update this share link");
  }

  const latestShareLink = await prisma.shareLink.findFirst({
    where: { noteId },
    orderBy: { createdAt: "desc" },
  });

  if (!latestShareLink) {
    return;
  }

  await prisma.shareLink.update({
    where: { id: latestShareLink.id },
    data: {
      revoked: !latestShareLink.revoked,
    },
  });

  revalidatePath(`/notes/${noteId}`);
}