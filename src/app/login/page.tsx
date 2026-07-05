"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
      headers: { "Content-Type": "application/json" },
    });
    if (res.ok) {
      window.location.href = "/";
    } else {
      const data = await res.json();
      setError(data.error || "Sai tên đăng nhập hoặc mật khẩu");
    }
  };

  return (
    <div className="container" style={{ maxWidth: 400, marginTop: "10vh" }}>
      <form className="card stack" onSubmit={handleLogin}>
        <h2 style={{ textAlign: "center" }}>Đăng nhập</h2>
        <p style={{ textAlign: "center", color: "var(--ink-soft)", marginBottom: 10 }}>
          Dành riêng cho giáo viên
        </p>

        {error && <div className="warn" style={{ color: "red" }}>{error}</div>}

        <div className="field">
          <label>Tên đăng nhập</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="field">
          <label>Mật khẩu</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button className="btn btn-primary" type="submit" style={{ marginTop: 10 }}>
          Đăng nhập vào hệ thống
        </button>
      </form>
    </div>
  );
}
