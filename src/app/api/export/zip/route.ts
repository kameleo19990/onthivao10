import { NextResponse } from "next/server";
import { buildExamDocx, buildAnswerDocx, ExamMeta } from "@/lib/docxExport";
import { GeneratedExam } from "@/lib/generateExam";
import { shuffleExam } from "@/lib/shuffleExam";
import JSZip from "jszip";

export async function POST(request: Request) {
  const body = (await request.json()) as { exam: GeneratedExam; meta: ExamMeta };
  const zip = new JSZip();

  const codes = ["101", "102", "103", "104"];

  for (const code of codes) {
    // Generate a uniquely shuffled exam for this code
    const shuffled = shuffleExam(body.exam);
    
    // Build the docx buffers passing the exam code
    const examBuffer = await buildExamDocx(shuffled, body.meta, code);
    const answerBuffer = await buildAnswerDocx(shuffled, body.meta, code);
    
    // Add them to the zip archive
    zip.file(`De-thi-ma-${code}.docx`, examBuffer);
    zip.file(`Dap-an-ma-${code}.docx`, answerBuffer);
  }

  // Generate the final zip buffer
  const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

  return new NextResponse(new Uint8Array(zipBuffer), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="Bo-4-Ma-De-Toan.zip"',
    },
  });
}
