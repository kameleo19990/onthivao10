import { NextResponse } from "next/server";
import { checkLogin, createSession } from "@/lib/authStore";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  const { username, password } = await request.json();

  const userId = checkLogin(username, password);
  if (!userId) {
    return NextResponse.json({ error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
  }

  const sessionId = createSession(userId);

  // Set cookies
  const cookieStore = await cookies();
  cookieStore.set("userId", userId, { httpOnly: true, path: "/" });
  cookieStore.set("sessionId", sessionId, { httpOnly: true, path: "/" });

  return NextResponse.json({ success: true });
}
