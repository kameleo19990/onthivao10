import Link from "next/link";
import { getAllExams } from "@/lib/examStore";
import { requireAuth } from "@/lib/authHelper";

export default async function QuanLyPage() {
  const userId = await requireAuth();
  const exams = getAllExams(userId as string);

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <h1>Quản lý bài thi</h1>
      <p className="lede">Danh sách các đề thi bạn đã tạo ra.</p>

      {exams.length === 0 ? (
        <div className="card">Chưa có đề thi nào.</div>
      ) : (
        <div className="stack">
          {exams.map((exam) => (
            <div key={exam.id} className="card" style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <h3>{exam.tenMaTran}</h3>
                <p style={{ margin: 0, color: "var(--color-fg-muted)" }}>
                  Tạo lúc: {new Date(exam.taoLuc).toLocaleString("vi-VN")}
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <span className="tag">{exam.tracNghiem.length} câu TN</span>
                  <span className="tag">{exam.tuLuan.length} câu TL</span>
                </div>
              </div>
              <div>
                <Link href={`/quan-ly/${exam.id}`} className="btn btn-primary">
                  Xem bài nộp
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
