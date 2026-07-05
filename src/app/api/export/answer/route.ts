import { NextResponse } from "next/server";
import { buildAnswerDocx, ExamMeta } from "@/lib/docxExport";
import { GeneratedExam } from "@/lib/generateExam";

export async function POST(request: Request) {
  const body = (await request.json()) as { exam: GeneratedExam; meta: ExamMeta };
  const buffer = await buildAnswerDocx(body.exam, body.meta);
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="dap-an-toan-vao-10.docx"',
    },
  });
}
