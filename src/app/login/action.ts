"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import { prisma } from "../../lib/prisma";
import { createSession } from "../../lib/auth";

export type LoginState = {
  error: string | null;
};

export async function loginUser(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "All fields are required" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Security Best Practice: Use a generic message for both wrong email and wrong password
    if (!user) {
      return { error: "Invalid credentials" };
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return { error: "Invalid credentials" };
    }

    await createSession(user.id);
  } catch (err) {
    console.error("Login verification crash:", err);
    return { error: "An unexpected error occurred. Please try again." };
  }

  // Redirect runs perfectly outside of the try-catch block
  redirect("/dashboard");
}