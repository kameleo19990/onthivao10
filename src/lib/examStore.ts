import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { SavedExam, Submission } from "./types";

const EXAMS_PATH = path.join(process.cwd(), "src", "data", "exams.json");
const SUBMISSIONS_PATH = path.join(process.cwd(), "src", "data", "submissions.json");

function readJsonArray<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf-8").trim();
  return raw ? (JSON.parse(raw) as T[]) : [];
}

function writeJsonArray<T>(filePath: string, data: T[]): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export function saveExam(exam: Omit<SavedExam, "id" | "taoLuc">): SavedExam {
  const all = readJsonArray<SavedExam>(EXAMS_PATH);
  const saved: SavedExam = { ...exam, id: randomUUID(), taoLuc: new Date().toISOString() };
  all.push(saved);
  writeJsonArray(EXAMS_PATH, all);
  return saved;
}

export function getExam(id: string): SavedExam | undefined {
  return readJsonArray<SavedExam>(EXAMS_PATH).find((e) => e.id === id);
}

export function addSubmission(submission: Omit<Submission, "id" | "nopLuc" | "trangThai">): Submission {
  const all = readJsonArray<Submission>(SUBMISSIONS_PATH);
  const saved: Submission = {
    ...submission,
    id: randomUUID(),
    nopLuc: new Date().toISOString(),
    trangThai: "CHUA_CHAM",
  };
  all.push(saved);
  writeJsonArray(SUBMISSIONS_PATH, all);
  return saved;
}

export function updateSubmissionGrade(
  submissionId: string,
  gradeData: { diemTuLuan: number[]; tongDiemTuLuan: number; nhanXet: string }
): Submission | null {
  const all = readJsonArray<Submission>(SUBMISSIONS_PATH);
  const idx = all.findIndex((s) => s.id === submissionId);
  if (idx === -1) return null;

  all[idx] = {
    ...all[idx],
    ...gradeData,
    trangThai: "DA_CHAM",
  };

  writeJsonArray(SUBMISSIONS_PATH, all);
  return all[idx];
}

export function getSubmissionsForExam(examId: string): Submission[] {
  return readJsonArray<Submission>(SUBMISSIONS_PATH)
    .filter((s) => s.examId === examId)
    .sort((a, b) => new Date(b.nopLuc).getTime() - new Date(a.nopLuc).getTime());
}

export function getAllExams(userId?: string): SavedExam[] {
  let exams = readJsonArray<SavedExam>(EXAMS_PATH);
  
  if (userId && userId !== "admin") {
    // If it's a regular user, only show their exams (and fallback for legacy exams without userId)
    // Actually, to strictly isolate, only show exams where e.userId === userId.
    // If we want legacy exams to be visible, maybe let admin own them.
    exams = exams.filter(e => e.userId === userId);
  } else if (userId === "admin") {
    // Admin sees all exams (or we can restrict to just admin's exams, but usually admin sees all)
    // The user said "tài khoản nào thì quản lí thi của giáo viên đó". Let's restrict admin to admin's own exams AND legacy exams.
    exams = exams.filter(e => e.userId === "admin" || !e.userId);
  }

  return exams.sort(
    (a, b) => new Date(b.taoLuc).getTime() - new Date(a.taoLuc).getTime()
  );
}
