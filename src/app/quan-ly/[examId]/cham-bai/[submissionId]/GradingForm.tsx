"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SavedExam, Submission } from "@/lib/types";
import HinhHocPreview from "@/app/questions/HinhHocPreview";

export default function GradingForm({
  exam,
  submission,
}: {
  exam: SavedExam;
  submission: Submission;
}) {
  const router = useRouter();
  const [diemTuLuan, setDiemTuLuan] = useState<number[]>(
    submission.diemTuLuan || exam.tuLuan.map(() => 0)
  );
  const [nhanXet, setNhanXet] = useState(submission.nhanXet || "");
  const [saving, setSaving] = useState(false);
  const [autoGrading, setAutoGrading] = useState(false);

  const tongDiemTuLuan = diemTuLuan.reduce((sum, val) => sum + val, 0);

  async function handleAutoGrade() {
    setAutoGrading(true);
    try {
      const res = await fetch(`/api/submissions/${submission.id}/auto-grade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questions: exam.tuLuan,
          studentAnswers: submission.tuLuanDapAn,
          studentImages: submission.tuLuanImages,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.diemTuLuan && Array.isArray(data.diemTuLuan)) {
          const newPoints = data.diemTuLuan.map((pt: any, i: number) => {
            const max = exam.tuLuan[i]?.diem || 0;
            const num = parseFloat(pt) || 0;
            return Math.min(Math.max(num, 0), max);
          });
          setDiemTuLuan(newPoints);
        }
        if (data.nhanXet) {
          setNhanXet(data.nhanXet);
        }
        alert("Chấm bài tự động thành công. Vui lòng kiểm tra lại điểm và nhận xét!");
      } else {
        const err = await res.json();
        alert("Lỗi: " + (err.error || "Không thể chấm tự động"));
      }
    } catch (e) {
      alert("Đã xảy ra lỗi khi kết nối với AI.");
    } finally {
      setAutoGrading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/submissions/${submission.id}/grade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diemTuLuan,
          tongDiemTuLuan,
          nhanXet,
        }),
      });
      if (res.ok) {
        alert("Đã lưu điểm thành công!");
        router.push(`/quan-ly/${exam.id}`);
        router.refresh();
      } else {
        alert("Có lỗi xảy ra khi lưu điểm.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Thông tin bài làm</h2>
        <p>Học sinh: <b>{submission.hoTen}</b></p>
        <p>Nộp lúc: {new Date(submission.nopLuc).toLocaleString("vi-VN")}</p>
        <p>
          Điểm trắc nghiệm (Máy chấm): <b>{submission.diemTracNghiem.toFixed(2)}</b> /{" "}
          {submission.tongDiemTracNghiem.toFixed(2)}
        </p>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Chấm phần Tự luận</h2>
        <button 
          className="btn" 
          onClick={handleAutoGrade}
          disabled={autoGrading}
          style={{ backgroundColor: "var(--color-accent)", color: "white" }}
        >
          {autoGrading ? "Đang chấm bằng AI..." : "✨ Chấm tự động bằng AI"}
        </button>
      </div>
      <div className="de-serif stack">
      {exam.tuLuan.map((q, i) => (
        <div key={q.id} className="question-card" style={{ borderLeft: "4px solid var(--color-accent)", paddingLeft: 16 }}>
          <div className="question-content">
            Câu {i + 1} (Tối đa {q.diem}đ). {q.noiDung}
          </div>
          {q.hinhHoc ? <HinhHocPreview hinhHoc={q.hinhHoc} /> : null}

          <div style={{ marginTop: 12, backgroundColor: "#f6f8fa", padding: 12, borderRadius: 6 }}>
            <b>Bài làm của học sinh:</b>
            <p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
              {submission.tuLuanDapAn[i] || <i style={{ color: "var(--color-fg-muted)" }}>Học sinh không ghi văn bản.</i>}
            </p>
            {submission.tuLuanImages && submission.tuLuanImages[i] && submission.tuLuanImages[i].length > 0 && (
              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                {submission.tuLuanImages[i].map((img, idx) => (
                  <a key={idx} href={img} target="_blank" rel="noreferrer">
                    <img
                      src={img}
                      alt="Bài làm"
                      style={{ height: 150, borderRadius: 4, objectFit: "cover", border: "1px solid var(--color-border)" }}
                    />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <details>
              <summary>Xem đáp án chuẩn (Barem)</summary>
              <div className="solution-box" style={{ marginTop: 8 }}>
                {q.loiGiai}
                {q.ySteps?.map((s, si) => (
                  <div key={si} style={{ marginTop: 8 }}>
                    <b>{s.nhan}</b> {s.loiGiai} <i>({s.diem}đ)</i>
                  </div>
                ))}
              </div>
            </details>
          </div>

          <div className="field" style={{ marginTop: 16, maxWidth: 200 }}>
            <label style={{ fontWeight: "bold", color: "var(--color-danger)" }}>Điểm giáo viên chấm:</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="number"
                min={0}
                max={q.diem}
                step={0.25}
                value={diemTuLuan[i]}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  const next = [...diemTuLuan];
                  next[i] = Math.min(Math.max(val, 0), q.diem);
                  setDiemTuLuan(next);
                }}
              />
              <span>/ {q.diem}</span>
            </div>
          </div>
        </div>
      ))}
      </div>

      <div className="card">
        <h3>Tổng kết</h3>
        <p>Tổng điểm Tự luận: <b>{tongDiemTuLuan.toFixed(2)}</b></p>
        <p>Tổng điểm toàn bài: <b>{(submission.diemTracNghiem + tongDiemTuLuan).toFixed(2)}</b> / 10</p>
        
        <div className="field" style={{ marginTop: 16 }}>
          <label>Nhận xét chung của giáo viên:</label>
          <textarea 
            rows={4} 
            value={nhanXet}
            onChange={(e) => setNhanXet(e.target.value)}
            placeholder="Ghi nhận xét gửi cho học sinh..."
          />
        </div>

        <button 
          className="btn btn-primary" 
          style={{ marginTop: 16 }}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Đang lưu..." : "Lưu kết quả chấm"}
        </button>
      </div>
    </div>
  );
}
