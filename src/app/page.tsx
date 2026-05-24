import { redirect } from "next/navigation";
import { getSessionUserId } from "../lib/auth"; // Adjust this import path if your lib folder is located somewhere else

export default async function IndexPage() {
  // Check if the user is already authenticated
  const userId = await getSessionUserId();

  if (userId) {
    // If logged in, send them straight to the dashboard
    redirect("/dashboard");
  } else {
    // If not logged in, send them to the login page
    redirect("/login");
  }
}