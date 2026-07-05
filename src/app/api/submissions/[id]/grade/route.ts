import { NextResponse } from "next/server";
import { updateSubmissionGrade } from "@/lib/examStore";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { diemTuLuan, tongDiemTuLuan, nhanXet } = body;

    const updated = updateSubmissionGrade(id, {
      diemTuLuan,
      tongDiemTuLuan,
      nhanXet,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy bài nộp" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi hệ thống khi lưu điểm" },
      { status: 500 }
    );
  }
}
