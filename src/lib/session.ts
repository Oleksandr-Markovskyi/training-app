import { redirect } from "next/navigation";
import { auth } from "@/auth";

/**
 * Returns the current session user's id, or redirects to /login if there is
 * no session. Call from Server Components/Actions that require auth.
 */
export async function getSessionUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session.user.id;
}
