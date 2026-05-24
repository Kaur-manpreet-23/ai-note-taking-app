"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { registerUser } from "./action";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const initialState = {
  error: null,
};

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerUser, initialState);
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (password !== confirmPassword) {
      e.preventDefault();
      setLocalError("Passwords do not match!");
    } else {
      setLocalError("");
    }
  };

  // Prioritize immediate local UI errors over existing server response records
  const displayError = localError || state?.error;

  return (
    <main className="min-h-screen bg-teal-600 flex items-center justify-center px-4">
      <Card className="w-full max-w-sm rounded-md">
        <CardContent className="p-7">
          <h1 className="text-2xl font-bold text-center mb-7">Signup</h1>

          <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
            />

            <Input
              name="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
            />

            {/* Displays "User already exists" or "Passwords do not match" without crashing */}
            {displayError && (
              <p className="text-sm font-medium text-red-600 text-center bg-red-50 p-2 rounded border border-red-200">
                {displayError}
              </p>
            )}

            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-teal-600 hover:bg-teal-700"
            >
              {isPending ? "Signing up..." : "Signup"}
            </Button>
          </form>

          <p className="text-sm text-center mt-5">
            Already have an account?{" "}
            <Link href="/login" className="text-teal-600 font-semibold">
              Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}