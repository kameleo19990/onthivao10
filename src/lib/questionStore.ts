import fs from "fs";
import path from "path";
import { CauHoi } from "./types";

const DATA_PATH = path.join(process.cwd(), "src", "data", "questions.json");

export function readQuestions(): CauHoi[] {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as CauHoi[];
}

export function writeQuestions(questions: CauHoi[]): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(questions, null, 2), "utf-8");
}

export function addQuestion(question: CauHoi): CauHoi[] {
  const all = readQuestions();
  all.push(question);
  writeQuestions(all);
  return all;
}

export function updateQuestion(id: string, question: CauHoi): CauHoi[] {
  const all = readQuestions();
  const idx = all.findIndex((q) => q.id === id);
  if (idx === -1) throw new Error("Không tìm thấy câu hỏi");
  all[idx] = question;
  writeQuestions(all);
  return all;
}

export function deleteQuestion(id: string): CauHoi[] {
  const all = readQuestions().filter((q) => q.id !== id);
  writeQuestions(all);
  return all;
}
