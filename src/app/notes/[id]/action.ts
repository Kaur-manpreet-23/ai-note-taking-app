"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getSessionUserId } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

export type UpdateNoteState = {
  error: string | null;
};

export async function updateNote(
  noteId: number,
  _prevState: UpdateNoteState,
  formData: FormData
): Promise<UpdateNoteState> {
  const userId = await getSessionUserId();

  if (!userId) {
    redirect("/login");
  }

  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();

  // FIXED: Handles empty input text gracefully without application level breaking
  if (!title || !content) {
    return { error: "Title and content are required" };
  }

  try {
    const note = await prisma.note.findUnique({
      where: { id: noteId },
      select: { createdBy: true },
    });

    if (!note) {
      return { error: "Note not found" };
    }

    if (note.createdBy !== userId) {
      return { error: "You are not allowed to update this note" };
    }

    await prisma.note.update({
      where: { id: noteId },
      data: {
        title,
        content,
      },
    });
  } catch (err) {
    console.error("Note update database exception:", err);
    return { error: "An unexpected error occurred while saving." };
  }

  revalidatePath(`/notes/${noteId}`);
  return { error: null };
}

export async function revokeAllShareLinks(noteId: number): Promise<void> {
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

  // FIXED: Overwrites and disables ALL existing links for this note at once
  await prisma.shareLink.updateMany({
    where: { 
      noteId,
      revoked: false // Only target currently active links
    },
    data: {
      revoked: true,
    },
  });

  revalidatePath(`/notes/${noteId}`);
}