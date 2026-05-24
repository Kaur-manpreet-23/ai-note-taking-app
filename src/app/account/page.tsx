"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useTransition } from "react";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { updatePassword } from "./action";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type AccountPageProps = {
  // Pass the user email down from the Server Component wrapper or layout
  user?: {
    email: string;
  };
};

export default function AccountPage({ user }: AccountPageProps) {
  const [state, formAction, isPending] = useActionState(updatePassword, {
    error: null,
    success: false,
  });

  const formRef = useRef<HTMLFormElement>(null);

  // Wipes the password input fields upon a successful modification
  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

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
                <Input 
                  className="pl-9 bg-gray-50 text-gray-500 cursor-not-allowed" 
                  value={user?.email || ""} 
                  readOnly 
                />
              </div>
            </div>

            <form ref={formRef} action={formAction} className="space-y-4">
              <h2 className="text-xl font-semibold">Update Password</h2>

              {/* Error and Success Alerts */}
              {state.error && (
                <div className="p-4 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl text-center">
                  {state.error}
                </div>
              )}
              
              {state.success && (
                <div className="p-4 text-sm font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  Password updated successfully!
                </div>
              )}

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

              <Button 
                type="submit" 
                disabled={isPending} 
                className="w-full bg-teal-600 hover:bg-teal-700"
              >
                {isPending ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}