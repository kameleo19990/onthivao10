"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import { addQuestion, updateQuestion, deleteQuestion, readQuestions } from "./questionStore";
import { CauHoi, ChuyenDe, LoaiCau, MucDo } from "./types";

function buildQuestionFromForm(formData: FormData): CauHoi {
  const loaiCau = formData.get("loaiCau") as LoaiCau;
  const chuyenDe = formData.get("chuyenDe") as ChuyenDe;
  const mucDo = formData.get("mucDo") as MucDo;
  const diem = parseFloat(String(formData.get("diem") ?? "0"));
  const noiDung = String(formData.get("noiDung") ?? "").trim();
  const nguon = String(formData.get("nguon") ?? "").trim() || undefined;
  const loiGiai = String(formData.get("loiGiai") ?? "").trim() || undefined;

  const question: CauHoi = {
    id: String(formData.get("id") ?? "") || randomUUID(),
    loaiCau,
    chuyenDe,
    mucDo,
    diem,
    noiDung,
    nguon,
  };

  if (loaiCau === "TN") {
    question.phuongAn = [
      String(formData.get("phuongAnA") ?? ""),
      String(formData.get("phuongAnB") ?? ""),
      String(formData.get("phuongAnC") ?? ""),
      String(formData.get("phuongAnD") ?? ""),
    ];
    question.dapAnDung = parseInt(String(formData.get("dapAnDung") ?? "0"), 10);
    question.loiGiai = loiGiai;
  } else {
    question.loiGiai = loiGiai;
  }

  return question;
}

export async function createQuestionAction(formData: FormData) {
  const question = buildQuestionFromForm(formData);
  addQuestion(question);
  revalidatePath("/questions");
  revalidatePath("/");
}

export async function updateQuestionAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const existing = readQuestions().find((q) => q.id === id);
  const question = buildQuestionFromForm(formData);
  // The simplified edit form doesn't expose multi-part (ySteps) editing —
  // keep the original steps intact so an edit never silently drops them.
  if (existing?.ySteps) {
    question.ySteps = existing.ySteps;
  }
  updateQuestion(id, question);
  revalidatePath("/questions");
}

export async function deleteQuestionAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  deleteQuestion(id);
  revalidatePath("/questions");
  revalidatePath("/");
}
