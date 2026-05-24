import { redirect } from "next/navigation";

import { getSessionUserId } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";
import { toggleLatestShareLinkStatus, updateNote } from "./action";
import { NoteEditor } from "./note-editor";

type NotePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function NotePage({ params }: NotePageProps) {
  const { id } = await params;
  const noteId = Number(id);

  if (Number.isNaN(noteId)) {
    redirect("/dashboard");
  }

  const userId = await getSessionUserId();

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: {
      shareLinks: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!note) {
    redirect("/dashboard");
  }

  const isOwner = userId === note.createdBy;

  const latestShareLink = note.shareLinks[0];

  const totalViews = await prisma.shareLink.aggregate({
    where: { noteId },
    _sum: {
      viewCount: true,
    },
  });

  const views = totalViews._sum.viewCount || 0;

  const updateNoteWithId = updateNote.bind(null, note.id);
 const toggleLatestShareLinkStatusWithId =
  toggleLatestShareLinkStatus.bind(null, note.id);

  return (
    <NoteEditor
      note={{
        id: note.id,
        title: note.title,
        content: note.content,
      }}
      views={views}
      isOwner={isOwner}
      latestShareLink={
        latestShareLink
          ? {
              token: latestShareLink.token,
              revoked: latestShareLink.revoked,
            }
          : undefined
      }
      updateNoteWithId={updateNoteWithId}
      toggleLatestShareLinkStatusWithId={
  toggleLatestShareLinkStatusWithId
}
    />
  );
}