import Link from "next/link";

import { registerUser } from "./action";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-teal-600 flex items-center justify-center px-4">
      <Card className="w-full max-w-sm rounded-md">
        <CardContent className="p-7">
          <h1 className="text-2xl font-bold text-center mb-7">Signup</h1>

          <form action={registerUser} className="space-y-4">
            <Input name="email" placeholder="Enter your email" />

            <Input
              name="password"
              type="password"
              placeholder="Create a password"
            />

            <Input
              name="confirmPassword"
              type="password"
              placeholder="Confirm your password"
            />

            <Button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700"
            >
              Signup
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