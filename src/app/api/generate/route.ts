import { NextResponse } from "next/server";
import { readQuestions } from "@/lib/questionStore";
import { MATRIX_PRESETS } from "@/lib/matrixPresets";
import { generateExam } from "@/lib/generateExam";

export async function POST(request: Request) {
  const body = await request.json();
  const matrixIndex = Number(body.matrixIndex ?? 0);
  const matrix = MATRIX_PRESETS[matrixIndex];
  if (!matrix) {
    return NextResponse.json({ error: "Không tìm thấy ma trận" }, { status: 400 });
  }
  const bank = readQuestions();
  const exam = generateExam(matrix, bank);
  return NextResponse.json(exam);
}
