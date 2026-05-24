"use server";

import { redirect } from "next/navigation";
import { prisma } from "../../../lib/prisma"; 
import { getSessionUserId } from "../../../lib/auth"; 

export type ActionState = {
  error: string | null;
};

export async function createNote(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const userId = await getSessionUserId();
  
  if (!userId) {
    return { error: "Unauthorized. Please log in again." };
  }

  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();

  // FIXED: Return an error state object instead of crashing with 'throw new Error'
  if (!title || !content) {
    return { error: "Title and content are required" };
  }

  let newNoteId: number;

  try {
    const newNote = await prisma.note.create({
      data: {
        title,
        content,
        createdBy: userId,
      },
    });
    newNoteId = newNote.id;
  } catch (err) {
    console.error("Database save error:", err);
    return { error: "Failed to save note. Please try again." };
  }

  // Redirect runs safely outside the try-catch block
  redirect(`/notes/${newNoteId}`);
}