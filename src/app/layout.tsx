import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getAuthStatus } from "@/lib/authHelper";
import LogoutButton from "@/components/LogoutButton";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "Máy tạo đề Toán vào 10",
  description: "Công cụ soạn đề ôn thi Toán vào lớp 10 cho giáo viên",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isAuth = await getAuthStatus();

  return (
    <html lang="vi">
      <body className={inter.className}>
        <header className="topbar">
          <Link href="/" className="brand">
            📐 Máy tạo đề Toán vào 10
          </Link>
          {isAuth ? (
            <nav style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
              <Link href="/questions">Ngân hàng câu hỏi</Link>
              <Link href="/generate">Tạo đề</Link>
              <Link href="/quan-ly">Quản lý thi</Link>
              {isAuth === "admin" && (
                <Link href="/admin/users" style={{ color: "var(--color-primary)", fontWeight: "bold" }}>
                  Quản lý Khách hàng
                </Link>
              )}
              <LogoutButton />
            </nav>
          ) : (
            <nav></nav>
          )}
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
