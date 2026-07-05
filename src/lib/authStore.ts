import fs from "fs";
import path from "path";
import crypto from "crypto";

const USERS_PATH = path.join(process.cwd(), "src", "data", "users.json");
const SESSIONS_PATH = path.join(process.cwd(), "src", "data", "sessions.json");

function ensureFiles() {
  if (!fs.existsSync(USERS_PATH)) {
    // Default admin:admin account (password 123456)
    const hash = crypto.createHash("sha256").update("123456").digest("hex");
    fs.writeFileSync(
      USERS_PATH,
      JSON.stringify([{ id: "admin", username: "admin", passwordHash: hash }])
    );
  }
  if (!fs.existsSync(SESSIONS_PATH)) {
    fs.writeFileSync(SESSIONS_PATH, JSON.stringify({}));
  }
}

export function checkLogin(username: string, plainPass: string) {
  ensureFiles();
  const users = JSON.parse(fs.readFileSync(USERS_PATH, "utf-8"));
  const hash = crypto.createHash("sha256").update(plainPass).digest("hex");
  const user = users.find(
    (u: any) => u.username === username && u.passwordHash === hash
  );
  if (!user) return null;
  return user.id;
}

export function createSession(userId: string) {
  ensureFiles();
  const sessions = JSON.parse(fs.readFileSync(SESSIONS_PATH, "utf-8"));
  const sessionId = crypto.randomUUID();
  // Khóa 1 thiết bị: Lưu đè sessionId của user này. 
  // Session cũ ở máy khác lập tức trở thành không hợp lệ.
  sessions[userId] = sessionId;
  fs.writeFileSync(SESSIONS_PATH, JSON.stringify(sessions, null, 2));
  return sessionId;
}

export function checkSession(userId: string, sessionId: string) {
  ensureFiles();
  const sessions = JSON.parse(fs.readFileSync(SESSIONS_PATH, "utf-8"));
  return sessions[userId] === sessionId;
}

export function removeSession(userId: string) {
  ensureFiles();
  const sessions = JSON.parse(fs.readFileSync(SESSIONS_PATH, "utf-8"));
  delete sessions[userId];
  fs.writeFileSync(SESSIONS_PATH, JSON.stringify(sessions, null, 2));
}

export function getUserIdBySession(sessionId: string) {
  ensureFiles();
  const sessions = JSON.parse(fs.readFileSync(SESSIONS_PATH, "utf-8"));
  for (const [uid, sid] of Object.entries(sessions)) {
    if (sid === sessionId) return uid;
  }
  return null;
}

// ---- QUẢN LÝ TÀI KHOẢN ----

export function getAllUsers() {
  ensureFiles();
  const users = JSON.parse(fs.readFileSync(USERS_PATH, "utf-8"));
  // Ẩn mã băm mật khẩu trước khi trả về
  return users.map((u: any) => ({ id: u.id, username: u.username }));
}

export function addUser(username: string, plainPass: string) {
  ensureFiles();
  const users = JSON.parse(fs.readFileSync(USERS_PATH, "utf-8"));
  
  if (users.find((u: any) => u.username === username)) {
    throw new Error("Tên đăng nhập đã tồn tại!");
  }

  const id = crypto.randomUUID();
  const hash = crypto.createHash("sha256").update(plainPass).digest("hex");
  
  users.push({ id, username, passwordHash: hash });
  fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 2));
}

export function deleteUser(id: string) {
  ensureFiles();
  if (id === "admin") throw new Error("Không thể xóa tài khoản Admin tối cao!");
  
  let users = JSON.parse(fs.readFileSync(USERS_PATH, "utf-8"));
  users = users.filter((u: any) => u.id !== id);
  fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 2));
  
  // Đồng thời xóa thẻ phiên đang online của user này (ép văng ngay lập tức)
  removeSession(id);
}
