"use server";

import { redirect } from "next/navigation";

import { getSessionUserId } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

export async function createNote(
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

  const note = await prisma.note.create({
    data: {
      title,
      content,
      createdBy: userId,
    },
  });

  redirect(`/notes/${note.id}`);
}