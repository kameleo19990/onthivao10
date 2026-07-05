import Link from "next/link";
import { readQuestions } from "@/lib/questionStore";
import { CHUYEN_DE_LIST } from "@/lib/types";
import { requireAuth } from "@/lib/authHelper";

export default async function Home() {
  await requireAuth();
  const questions = readQuestions();
  const tn = questions.filter((q) => q.loaiCau === "TN").length;
  const tl = questions.filter((q) => q.loaiCau === "TuLuan").length;

  return (
    <div className="stack">
      <div>
        <h1>Máy tạo đề Toán vào 10</h1>
        <p className="lede">
          Ngân hàng câu hỏi gắn tag chuyên đề &amp; mức độ, tạo đề theo ma trận và xuất
          Word đề thi + đáp án có thang điểm.
        </p>
      </div>

      <div className="grid-2">
        <Link href="/questions" className="card">
          <h2 style={{ marginTop: 0 }}>Ngân hàng câu hỏi</h2>
          <p className="lede" style={{ marginBottom: 8 }}>
            Hiện có <b>{tn}</b> câu trắc nghiệm và <b>{tl}</b> câu tự luận, phủ{" "}
            {CHUYEN_DE_LIST.length} chuyên đề.
          </p>
          <span className="tag">Xem &amp; thêm câu hỏi →</span>
        </Link>

        <Link href="/generate" className="card">
          <h2 style={{ marginTop: 0 }}>Tạo đề theo ma trận</h2>
          <p className="lede" style={{ marginBottom: 8 }}>
            Chọn ma trận, sinh đề tự động, xuất file Word đề thi và đáp án kèm
            thang điểm.
          </p>
          <span className="tag">Tạo đề mới →</span>
        </Link>
      </div>
    </div>
  );
}
