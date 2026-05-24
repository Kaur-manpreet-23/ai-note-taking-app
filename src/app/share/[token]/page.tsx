import { cookies, headers } from "next/headers"; // Added headers import
import { Lock, X } from "lucide-react";
import Link from "next/link";

import { AccessType, ShareType } from "../../../generated/prisma/client";
import { prisma } from "../../../lib/prisma";
import { unlockPasswordShareLink } from "./action";
import { ShareForm } from "./share-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SharePageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{
    noteId?: string;
    error?: string;
  }>;
};

function ErrorCard({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-6 text-center">
          <h1 className="text-2xl font-bold text-red-600">Access denied</h1>
          <p className="mt-3 text-muted-foreground">{message}</p>
        </CardContent>
      </Card>
    </main>
  );
}

async function consumePublicView(shareLinkId: number, isOneTime: boolean) {
  const now = new Date();

  const result = await prisma.shareLink.updateMany({
    where: {
      id: shareLinkId,
      revoked: false,
      accessType: AccessType.PUBLIC,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      ...(isOneTime ? { usedAt: null } : {}),
    },
    data: {
      ...(isOneTime ? { usedAt: now } : {}),
      viewCount: {
        increment: 1,
      },
    },
  });

  return result.count === 1;
}

export default async function SharePage({
  params,
  searchParams,
}: SharePageProps) {
  const { token } = await params;
  const query = await searchParams;

  if (token === "new") {
    const noteId = Number(query.noteId);

    if (!query.noteId || Number.isNaN(noteId)) {
      return <ErrorCard message="Invalid note id for sharing." />;
    }

    return <ShareForm noteId={noteId} />;
  }

  const link = await prisma.shareLink.findUnique({
    where: { token },
    include: {
      note: true,
    },
  });

  if (!link) return <ErrorCard message="Invalid share link." />;
  if (link.revoked) return <ErrorCard message="This share link has been revoked." />;

  if (link.expiresAt && link.expiresAt <= new Date()) {
    return <ErrorCard message="This share link has expired." />;
  }

  // --- FIXED: BOT / PREVIEW CRAWLER PROTECTION ---
  const reqHeaders = await headers();
  const userAgent = (reqHeaders.get("user-agent") || "").toLowerCase();
  
  // List of common link preview scrapers (WhatsApp, Slack, Telegram, Discord, etc.)
  const isBot = /whatsapp|facebookexternalhit|telegrambot|slackbot|discordbot|twitterbot|linkedinbot|embedly/i.test(userAgent);

  if (isBot) {
    // Return a bare-minimum shell with meta tags so WhatsApp gets its preview,
    // but EXIT EARLY so database consumption logic below never touches it.
    return (
      <html lang="en">
        <head>
          <title>{link.note.title}</title>
          <meta property="og:title" content={link.note.title} />
          <meta property="og:description" content="Click to view this secure one-time shared note." />
        </head>
        <body>
          <p>Previewing Link...</p>
        </body>
      </html>
    );
  }
  // -----------------------------------------------

  const cookieStore = await cookies();
  const hasPasswordAccess = cookieStore.get(`share_access_${token}`)?.value === "true";

  // FLOW A: Handle PUBLIC Access Types Safely
  if (link.accessType === AccessType.PUBLIC) {
    if (link.shareType === ShareType.ONE_TIME && link.usedAt) {
      return <ErrorCard message="This one-time link has already been used." />;
    }

    const consumed = await consumePublicView(link.id, link.shareType === ShareType.ONE_TIME);
    if (!consumed) {
      return <ErrorCard message="This share link is no longer accessible." />;
    }
  } 
  
  // FLOW B: Handle PASSWORD_PROTECTED Access Types Safely
  else if (link.accessType === AccessType.PASSWORD_PROTECTED) {
    if (link.shareType === ShareType.ONE_TIME && link.usedAt && !hasPasswordAccess) {
      return <ErrorCard message="This one-time link has already been used." />;
    }

    if (!hasPasswordAccess) {
      const unlockWithToken = unlockPasswordShareLink.bind(null, token);

      return (
        <main className="flex min-h-screen items-center justify-center bg-gray-900/60 px-4">
          <Card className="w-full max-w-md rounded-2xl">
            <CardContent className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <h1 className="text-xl font-bold">Password Required</h1>
                <Link href="/dashboard">
                  <X className="text-teal-600" size={20} />
                </Link>
              </div>

              <p className="mb-5 text-sm text-muted-foreground">
                This note is password protected. Enter the access key to unlock it.
              </p>

              {query.error === "wrong-password" && (
                <p className="mb-3 text-sm text-red-600">
                  Wrong password. Please try again.
                </p>
              )}

              <form action={unlockWithToken} className="space-y-4">
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    size={16}
                  />
                  <Input
                    name="password"
                    type="password"
                    className="pl-9"
                    placeholder="Enter access key"
                  />
                </div>

                <Button className="w-full bg-teal-600 hover:bg-teal-700">
                  Unlock Note
                </Button>
              </form>
            </CardContent>
          </Card>
        </main>
      );
    }
  }

  // Render Note Content securely if checks pass
  return (
    <main className="min-h-screen bg-white">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-8 py-5">
          <Link href="/dashboard">
            <X className="text-teal-600" size={24} />
          </Link>
          <h1 className="text-3xl font-bold">{link.note.title}</h1>
          <div className="w-6" />
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-8 py-10">
        <Card className="min-h-[520px] rounded-2xl">
          <CardContent className="p-8">
            <p className="whitespace-pre-wrap text-lg leading-8">
              {link.note.content}
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}