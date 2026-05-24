"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import { prisma } from "../../lib/prisma";
import { createSession } from "../../lib/auth";

// Define the shape of our server response state
export type RegisterState = {
  error: string | null;
};

export async function registerUser(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (!email || !password || !confirmPassword) {
    return { error: "All fields are required" };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match" };
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    // FIXED: Returning an error state object instead of crashing with 'throw new Error'
    if (existingUser) {
      return { error: "User already exists" };
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
      },
    });

    await createSession(user.id);
  } catch (err) {
    console.error("Signup database failure:", err);
    return { error: "Something went wrong. Please try again." };
  }

  // Redirect runs cleanly outside of the try-catch block
  redirect("/dashboard");
}