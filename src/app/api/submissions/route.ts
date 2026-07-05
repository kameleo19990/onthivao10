import { NextResponse } from "next/server";
import { addSubmission, getExam } from "@/lib/examStore";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    examId: string;
    hoTen: string;
    tracNghiemDapAn: (number | null)[];
    tuLuanDapAn: string[];
    tuLuanImages?: string[][];
  };

  const exam = getExam(body.examId);
  if (!exam) {
    return NextResponse.json({ error: "Không tìm thấy đề thi" }, { status: 404 });
  }

  // Handle images
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const savedImages: string[][] = [];
  if (body.tuLuanImages) {
    for (let i = 0; i < body.tuLuanImages.length; i++) {
      const qImages = body.tuLuanImages[i];
      const qSaved: string[] = [];
      for (const base64Str of qImages) {
        if (!base64Str) continue;
        const matches = base64Str.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const extension = matches[1].split("/")[1] || "png";
          const buffer = Buffer.from(matches[2], "base64");
          const fileName = `${crypto.randomUUID()}.${extension}`;
          const filePath = path.join(uploadDir, fileName);
          fs.writeFileSync(filePath, buffer);
          qSaved.push(`/uploads/${fileName}`);
        }
      }
      savedImages.push(qSaved);
    }
  }

  let soCauDung = 0;
  let diemTracNghiem = 0;
  exam.tracNghiem.forEach((q, i) => {
    if (body.tracNghiemDapAn[i] === q.dapAnDung) {
      soCauDung += 1;
      diemTracNghiem += q.diem;
    }
  });
  const tongDiemTracNghiem = exam.tracNghiem.reduce((s, q) => s + q.diem, 0);

  const saved = addSubmission({
    examId: body.examId,
    hoTen: body.hoTen.trim() || "Học sinh ẩn danh",
    tracNghiemDapAn: body.tracNghiemDapAn,
    tuLuanDapAn: body.tuLuanDapAn,
    tuLuanImages: savedImages,
    soCauDung,
    diemTracNghiem,
    tongDiemTracNghiem,
  });

  return NextResponse.json(saved);
}
