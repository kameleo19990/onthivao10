import { getExam, getSubmissionsForExam } from "@/lib/examStore";

export default async function KetQuaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const exam = getExam(id);
  const submissions = getSubmissionsForExam(id);

  if (!exam) {
    return (
      <div className="stack">
        <h1>Không tìm thấy đề thi</h1>
      </div>
    );
  }

  return (
    <div className="stack">
      <div>
        <h1>Kết quả: {exam.tenMaTran}</h1>
        <p className="lede">
          {exam.meta.truong} — Năm học {exam.meta.namHoc}. {submissions.length} học sinh
          đã nộp bài.
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="empty">Chưa có học sinh nào nộp bài qua link này.</div>
      ) : (
        <div className="tablewrap de-serif">
          <table>
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Đúng / Tổng câu TN</th>
                <th>Điểm TN</th>
                <th>Nộp lúc</th>
                <th>Đáp số tự luận</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td>{s.hoTen}</td>
                  <td>
                    {s.soCauDung}/{exam.tracNghiem.length}
                  </td>
                  <td>
                    {s.diemTracNghiem.toFixed(2)}/{s.tongDiemTracNghiem.toFixed(2)}
                  </td>
                  <td>{new Date(s.nopLuc).toLocaleString("vi-VN")}</td>
                  <td>
                    <div className="stack" style={{ gap: 4 }}>
                      {exam.tuLuan.map((q, i) =>
                        s.tuLuanDapAn[i] ? (
                          <div key={q.id} style={{ fontSize: 12.5 }}>
                            Câu {i + 1}: {s.tuLuanDapAn[i]}
                          </div>
                        ) : null
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
