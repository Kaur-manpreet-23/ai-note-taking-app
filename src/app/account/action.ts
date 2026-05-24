"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import { getSessionUserId } from "../../lib/auth";
import { prisma } from "../../lib/prisma";

export type PasswordActionState = {
  error: string | null;
  success: boolean;
};

export async function updatePassword(
  _prevState: PasswordActionState,
  formData: FormData
): Promise<PasswordActionState> {
  const userId = await getSessionUserId();

  if (!userId) {
    redirect("/login");
  }

  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");

  // FIXED: Return state messages rather than breaking execution lines
  if (!currentPassword || !newPassword) {
    return { error: "Both password fields are required", success: false };
  }

  if (newPassword.length < 6) {
    return { error: "New password must be at least 6 characters", success: false };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      redirect("/login");
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return { error: "Current password is incorrect", success: false };
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    return { error: null, success: true };
  } catch (error) {
    console.error("Password update error:", error);
    return { error: "An unexpected error occurred. Please try again.", success: false };
  }
}