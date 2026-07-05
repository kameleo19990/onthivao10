import { cookies } from "next/headers";
import { checkSession } from "./authStore";
import { redirect } from "next/navigation";

export async function requireAuth() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  const sessionId = cookieStore.get("sessionId")?.value;

  if (!userId || !sessionId || !checkSession(userId, sessionId)) {
    redirect("/login");
  }
  
  return userId;
}

export async function getAuthStatus() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  const sessionId = cookieStore.get("sessionId")?.value;

  if (!userId || !sessionId || !checkSession(userId, sessionId)) {
    return false;
  }
  return userId;
}
