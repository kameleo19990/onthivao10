import Link from "next/link";
import { getExam, getSubmissionsForExam } from "@/lib/examStore";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/authHelper";
import ScoreDashboard from "@/components/ScoreDashboard";

export default async function ExamSubmissionsPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;
  const exam = getExam(examId);
  const userId = await requireAuth();

  if (!exam || (exam.userId && exam.userId !== userId && userId !== "admin")) {
    notFound();
  }

  const submissions = getSubmissionsForExam(examId);

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <Link href="/quan-ly" style={{ display: "inline-block", marginBottom: 16 }}>
        &larr; Quay lại Quản lý
      </Link>
      <h1>Danh sách bài nộp: {exam.tenMaTran}</h1>
      <p className="lede">
        Có <b>{submissions.length}</b> học sinh đã nộp bài.
      </p>

      <ScoreDashboard submissions={submissions} />

      {submissions.length === 0 ? (
        <div className="card">Chưa có bài nộp nào.</div>
      ) : (
        <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--color-border)", textAlign: "left" }}>
              <th style={{ padding: "12px 8px" }}>Họ tên</th>
              <th style={{ padding: "12px 8px" }}>Thời gian nộp</th>
              <th style={{ padding: "12px 8px" }}>Trắc nghiệm</th>
              <th style={{ padding: "12px 8px" }}>Tự luận</th>
              <th style={{ padding: "12px 8px" }}>Trạng thái</th>
              <th style={{ padding: "12px 8px" }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((sub) => (
              <tr key={sub.id} style={{ borderBottom: "1px solid var(--color-border)" }}>
                <td style={{ padding: "12px 8px", fontWeight: "bold" }}>{sub.hoTen}</td>
                <td style={{ padding: "12px 8px" }}>
                  {new Date(sub.nopLuc).toLocaleString("vi-VN")}
                </td>
                <td style={{ padding: "12px 8px" }}>
                  {sub.diemTracNghiem.toFixed(2)} / {sub.tongDiemTracNghiem.toFixed(2)}
                </td>
                <td style={{ padding: "12px 8px" }}>
                  {sub.trangThai === "DA_CHAM" ? (
                    <b>{sub.tongDiemTuLuan?.toFixed(2)}</b>
                  ) : (
                    <span style={{ color: "var(--color-fg-muted)" }}>Chưa có điểm</span>
                  )}
                </td>
                <td style={{ padding: "12px 8px" }}>
                  {sub.trangThai === "DA_CHAM" ? (
                    <span className="tag" style={{ backgroundColor: "#2da44e", color: "white" }}>
                      Đã chấm
                    </span>
                  ) : (
                    <span className="tag tag-red">Chưa chấm</span>
                  )}
                </td>
                <td style={{ padding: "12px 8px" }}>
                  <Link
                    href={`/quan-ly/${examId}/cham-bai/${sub.id}`}
                    className="btn"
                  >
                    Chấm bài
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
