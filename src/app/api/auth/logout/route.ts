import { NextResponse } from "next/server";
import { removeSession } from "@/lib/authStore";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (userId) {
    removeSession(userId);
  }

  cookieStore.delete("userId");
  cookieStore.delete("sessionId");

  return NextResponse.json({ success: true });
}
