import Link from "next/link";
import { redirect } from "next/navigation";
import { Eye, LogOut, Plus, User, MoreHorizontal } from "lucide-react";

import { getSessionUserId } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { logoutUser } from "./action";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function DashboardPage() {
  const userId = await getSessionUserId();

  if (!userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    redirect("/login");
  }

  const noteCount = await prisma.note.count({
    where: { createdBy: userId },
  });

  const recentNotes = await prisma.note.findMany({
    where: { createdBy: userId },
    orderBy: { updatedAt: "desc" },
    take: 5,
    include: {
      shareLinks: {
        select: {
          viewCount: true,
        },
      },
    },
  });

  return (
    <main className="min-h-screen bg-white px-6 py-8">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Signed in as {user.email}
            </p>
            <p className="mt-1 text-sm text-teal-600">
              Total notes: {noteCount}
            </p>
          </div>

          <div className="space-y-2 text-sm text-teal-600">
            <Link href="/account" className="flex items-center gap-2">
              <User size={16} /> Account Info
            </Link>

            <form action={logoutUser}>
              <Button
                type="submit"
                variant="ghost"
                className="h-auto p-0 text-teal-600 hover:bg-transparent hover:text-teal-700"
              >
                <LogOut size={16} /> Logout
              </Button>
            </form>
          </div>
        </div>

        {noteCount === 0 ? (
          <Card className="border-2 border-dashed border-teal-500 bg-teal-50">
            <CardContent className="flex min-h-[300px] flex-col items-center justify-center text-center text-teal-700">
              <Plus size={60} />
              <h2 className="mt-4 text-2xl font-bold">Create your first note</h2>
              <p className="mt-2 text-sm text-teal-600">
                Start by creating a secure shareable note.
              </p>

              <Link href="/notes/new">
                <Button className="mt-6 bg-teal-600 hover:bg-teal-700">
                  Create Note
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/notes/new">
              <Card className="h-64 border-2 border-dashed border-teal-500 bg-teal-50 transition hover:shadow-md">
                <CardContent className="flex h-full flex-col items-center justify-center text-teal-600">
                  <Plus size={56} strokeWidth={2.5} />
                  <p className="mt-3 text-center text-base leading-tight">
                    Create a <br /> new note
                  </p>
                </CardContent>
              </Card>
            </Link>

            {recentNotes.map((note) => {
              const views = note.shareLinks.reduce(
                (total, link) => total + link.viewCount,
                0
              );

              return (
                <Link key={note.id} href={`/notes/${note.id}`}>
                  <Card className="h-64 transition hover:shadow-md">
                    <CardContent className="flex h-full flex-col justify-between p-5">
                      <div>
                        <h2 className="mb-5 text-lg font-bold">{note.title}</h2>

                        <div className="h-32 overflow-hidden rounded-lg border bg-gray-50 p-4 text-sm text-muted-foreground">
                          {note.content.slice(0, 130)}
                          {note.content.length > 130 ? "..." : ""}
                        </div>
                      </div>

                      <p className="flex items-center gap-2 text-sm text-teal-600">
                        <Eye size={18} /> {views} views
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}

            {noteCount > 5 && (
              <Link href="/notes">
                <Card className="h-64 transition hover:shadow-md">
                  <CardContent className="flex h-full flex-col items-center justify-center text-teal-600">
                    <MoreHorizontal size={56} />
                    <p className="mt-3 text-base font-medium">See more</p>
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
}