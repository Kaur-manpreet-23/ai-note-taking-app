"use client";

import Link from "next/link";
import { useState, useActionState } from "react";
import { Eye, Save, X } from "lucide-react";

import { createNote } from "./action";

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

const initialState = {
  error: null,
};

export default function NewNotePage() {
  const [state, formAction, isPending] = useActionState(createNote, initialState);
  const [isDirty, setIsDirty] = useState(false);

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5">
          {isDirty ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button type="button">
                  <X className="text-teal-600" size={26} />
                </button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Discard changes?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You have unsaved changes. If you leave now, your note will
                    not be saved.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>Keep editing</AlertDialogCancel>
                  <AlertDialogAction asChild>
                    <Link href="/dashboard">Discard</Link>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <Link href="/dashboard">
              <X className="text-teal-600" size={26} />
            </Link>
          )}

          <h1 className="text-3xl font-bold">Create New Note</h1>

          <div className="flex items-center gap-2 text-xl text-teal-600">
            <Eye size={22} />
            <span>0 views</span>
          </div>
        </div>
      </header>

      {/* FIXED: Form now routes through formAction tracking state hook */}
      <form action={formAction}>
        <section className="mx-auto max-w-7xl px-8 py-10">
          
          {/* Elegant rendering block for empty validations instead of a crash */}
          {state?.error && (
            <div className="mb-6 p-4 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl text-center">
              {state.error}
            </div>
          )}

          <div className="mb-8 flex items-center justify-between">
            <div className="flex gap-4">
              <Button
                type="submit"
                variant="outline"
                disabled={isPending}
                className="border-teal-600 px-5 py-5 text-base text-teal-600"
              >
                <Save size={18} /> {isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>

          <Card className="min-h-[520px] rounded-2xl">
            <CardContent className="space-y-6 p-8">
              <Input
                name="title"
                className="h-14 border-0 text-2xl font-bold shadow-none focus-visible:ring-0"
                placeholder="Untitled Note"
                onChange={() => setIsDirty(true)}
              />

              <Textarea
                name="content"
                className="min-h-[420px] resize-none border-0 text-lg leading-8 shadow-none focus-visible:ring-0"
                placeholder="Start writing your note here..."
                onChange={() => setIsDirty(true)}
              />
            </CardContent>
          </Card>
        </section>
      </form>
    </main>
  );
}