import { NextResponse } from "next/server";
import { saveExam } from "@/lib/examStore";
import { GeneratedExam } from "@/lib/generateExam";
import { ExamMeta } from "@/lib/docxExport";
import { getAuthStatus } from "@/lib/authHelper";

export async function POST(request: Request) {
  const userId = await getAuthStatus();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { exam: GeneratedExam; meta: ExamMeta };
  const saved = saveExam({
    userId: userId as string,
    tenMaTran: body.exam.tenMaTran,
    meta: body.meta,
    tracNghiem: body.exam.tracNghiem,
    tuLuan: body.exam.tuLuan,
  });
  return NextResponse.json({ id: saved.id });
}
