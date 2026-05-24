"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginUser } from "./action";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const initialState = {
  error: null,
};

export default function LoginPage() {
  // Tie the action and state tracking properties safely together
  const [state, formAction, isPending] = useActionState(loginUser, initialState);

  return (
    <main className="min-h-screen bg-teal-600 flex items-center justify-center px-4">
      <Card className="w-full max-w-sm rounded-md">
        <CardContent className="p-7">
          <h1 className="text-2xl font-bold text-center mb-7">Login</h1>

          <form action={formAction} className="space-y-4">
            <Input
              name="email"
              type="email"
              required
              placeholder="Enter your email"
            />

            <Input
              name="password"
              type="password"
              required
              placeholder="Enter your password"
            />

            <p className="text-sm text-teal-600 cursor-pointer hover:underline">
              Forgot password?
            </p>

            {/* Elegant rendering block for errors instead of the runtime system breaking */}
            {state?.error && (
              <p className="text-sm font-medium text-red-600 text-center bg-red-50 p-2 rounded border border-red-200">
                {state.error}
              </p>
            )}

            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-teal-600 hover:bg-teal-700"
            >
              {isPending ? "Logging in..." : "Login"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-teal-600 hover:underline"
            >
              Signup
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}