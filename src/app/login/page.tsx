import Link from "next/link";

import { loginUser } from "./action";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-teal-600 flex items-center justify-center px-4">
      <Card className="w-full max-w-sm rounded-md">
        <CardContent className="p-7">
          <h1 className="text-2xl font-bold text-center mb-7">
            Login
          </h1>

          <form action={loginUser} className="space-y-4">
            <Input
              name="email"
              placeholder="Enter your email"
            />

            <Input
              name="password"
              type="password"
              placeholder="Enter your password"
            />

            <p className="text-sm text-teal-600">
              Forgot password?
            </p>

            <Button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700"
            >
              Login
            </Button>
          </form>

          <p className="mt-5 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-teal-600"
            >
              Signup
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}