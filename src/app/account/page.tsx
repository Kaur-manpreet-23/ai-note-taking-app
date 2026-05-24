import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Lock, Mail } from "lucide-react";

import { getSessionUserId } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { updatePassword } from "./action";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function AccountPage() {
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

  return (
    <main className="min-h-screen bg-white px-6 py-8">
      <div className="mx-auto w-full max-w-xl">
        <Link href="/dashboard" className="mb-6 flex items-center gap-2 text-teal-600">
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <Card>
          <CardContent className="space-y-6 p-7">
            <h1 className="text-3xl font-bold">Account Info</h1>

            <div>
              <label className="mb-2 block text-sm font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <Input className="pl-9" value={user.email} readOnly />
              </div>
            </div>

            <form action={updatePassword} className="space-y-4">
              <h2 className="text-xl font-semibold">Update Password</h2>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <Input
                    name="currentPassword"
                    type="password"
                    className="pl-9"
                    placeholder="Enter current password"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <Input
                    name="newPassword"
                    type="password"
                    className="pl-9"
                    placeholder="Enter new password"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700">
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}