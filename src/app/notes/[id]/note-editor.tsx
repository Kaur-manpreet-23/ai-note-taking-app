"use client";

import Link from "next/link";
import { useState, useActionState, useEffect } from "react";
import { Edit, Eye, Save, Share2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type NoteEditorProps = {
  note: {
    id: number;
    title: string;
    content: string;
  };
  views: number;
  isOwner: boolean;
  latestShareLink?: {
    token: string;
    revoked: boolean;
  };
  updateNoteWithId: (prevState: any, formData: FormData) => Promise<{ error: string | null }>;
  revokeAllShareLinksWithId: () => Promise<void>; // Renamed cleanly to match intent
};

export function NoteEditor({
  note,
  views,
  isOwner,
  latestShareLink,
  updateNoteWithId,
  revokeAllShareLinksWithId,
}: NoteEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [state, formAction, isPending] = useActionState(updateNoteWithId, { error: null });

  useEffect(() => {
    if (!isPending && !state?.error && isEditing) {
      setIsEditing(false);
    }
  }, [isPending, state]);

  // Only enabled if a link exists in the DB and is currently active (not revoked)
  const hasActiveLink = latestShareLink && !latestShareLink.revoked;

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5">
          <Link href="/dashboard">
            <X className="text-teal-600" size={26} />
          </Link>

          <h1 className="text-3xl font-bold">{note.title}</h1>

          <div className="flex items-center gap-2 text-xl text-teal-600">
            <Eye size={22} />
            <span>{views} views</span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-8 py-10">
        {state?.error && (
          <div className="mb-6 p-4 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl text-center">
            {state.error}
          </div>
        )}

        {isOwner && (
          <div className="mb-8 flex items-center justify-between">
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                disabled={isEditing || isPending}
                onClick={() => setIsEditing(true)}
                className="border-teal-600 px-5 py-5 text-base text-teal-600"
              >
                <Edit size={18} /> Edit
              </Button>

              <Button
                form="update-note-form"
                type="submit"
                disabled={!isEditing || isPending}
                className="border-teal-600 px-5 py-5 text-base text-teal-600"
              >
                <Save size={18} /> {isPending ? "Saving..." : "Save"}
              </Button>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={!hasActiveLink}
                >
                  Revoke Link
                </Button>
              </AlertDialogTrigger>
              
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    All the active links associated with this note will be disabled. 
                    Anyone trying to use old links will lose immediate access.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  
                  <form action={revokeAllShareLinksWithId}>
                    <AlertDialogAction type="submit" className="bg-red-600 hover:bg-red-700 text-white">
                      Yes, Revoke All
                    </AlertDialogAction>
                  </form>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}

        <form id="update-note-form" action={formAction}>
          <Card className="min-h-[520px] rounded-2xl">
            <CardContent className="space-y-6 p-8">
              {isOwner ? (
                <Input
                  name="title"
                  defaultValue={note.title}
                  readOnly={!isEditing}
                  className="h-14 border-0 text-2xl font-bold shadow-none focus-visible:ring-0 read-only:cursor-default read-only:bg-transparent"
                />
              ) : (
                <h2 className="text-2xl font-bold">{note.title}</h2>
              )}

              <Textarea
                name="content"
                readOnly={!isOwner || !isEditing}
                defaultValue={note.content}
                className="min-h-[420px] resize-none border-0 text-lg leading-8 shadow-none focus-visible:ring-0 read-only:cursor-default read-only:bg-transparent"
              />
            </CardContent>
          </Card>
        </form>

        {isOwner && (
          <Link href={`/share/new?noteId=${note.id}`}>
            <Button
              type="button"
              className="mt-8 w-full bg-teal-600 py-6 text-base hover:bg-teal-700"
            >
              <Share2 size={18} /> Share
            </Button>
          </Link>
        )}
      </section>
    </main>
  );
}