import { getExam } from "@/lib/examStore";
import ExamTakingForm from "./ExamTakingForm";

export default async function LamBaiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const exam = getExam(id);

  if (!exam) {
    return (
      <div className="stack">
        <h1>Không tìm thấy đề thi</h1>
        <p className="lede">Đường link này không hợp lệ hoặc đề đã bị xoá.</p>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="de-serif">
        <h1>{exam.meta.truong}</h1>
        <p className="lede">
          Kỳ thi tuyển sinh vào lớp 10 THPT — Năm học {exam.meta.namHoc} — Môn Toán —
          Thời gian làm bài: {exam.meta.thoiGian}
        </p>
      </div>
      <ExamTakingForm exam={exam} />
    </div>
  );
}
