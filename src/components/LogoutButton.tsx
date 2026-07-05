"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  return (
    <button
      onClick={handleLogout}
      style={{
        background: "transparent",
        border: "none",
        color: "var(--ink-soft)",
        cursor: "pointer",
        textDecoration: "underline",
        fontSize: "0.9rem",
      }}
    >
      Đăng xuất
    </button>
  );
}
