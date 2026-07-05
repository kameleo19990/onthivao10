"use client";

import { useState } from "react";
import { SavedExam } from "@/lib/types";
import GraphPreview from "@/app/questions/GraphPreview";
import HinhHocPreview from "@/app/questions/HinhHocPreview";

const LETTERS = ["A", "B", "C", "D"];

export default function ExamTakingForm({ exam }: { exam: SavedExam }) {
  const [hoTen, setHoTen] = useState("");
  const [tnAnswers, setTnAnswers] = useState<(number | null)[]>(
    exam.tracNghiem.map(() => null)
  );
  const [tlAnswers, setTlAnswers] = useState<string[]>(exam.tuLuan.map(() => ""));
  const [tlImages, setTlImages] = useState<string[][]>(exam.tuLuan.map(() => []));
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    soCauDung: number;
    diemTracNghiem: number;
    tongDiemTracNghiem: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!hoTen.trim()) {
      setError("Vui lòng nhập họ tên trước khi nộp bài.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Limit": "50mb" },
        body: JSON.stringify({
          examId: exam.id,
          hoTen,
          tracNghiemDapAn: tnAnswers,
          tuLuanDapAn: tlAnswers,
          tuLuanImages: tlImages,
        }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="stack de-serif">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Kết quả phần trắc nghiệm</h2>
          <p className="lede" style={{ marginBottom: 0 }}>
            {hoTen} — Đúng {result.soCauDung}/{exam.tracNghiem.length} câu — Điểm trắc
            nghiệm: <b>{result.diemTracNghiem.toFixed(2)}</b>/{result.tongDiemTracNghiem.toFixed(2)}
          </p>
        </div>

        <h2>Xem lại phần trắc nghiệm</h2>
        <div className="stack">
          {exam.tracNghiem.map((q, i) => {
            const chon = tnAnswers[i];
            const dung = chon === q.dapAnDung;
            return (
              <div key={q.id} className="question-card">
                <div className="question-meta">
                  <span className={dung ? "tag" : "tag tag-red"}>
                    {dung ? "Đúng" : "Sai"}
                  </span>
                  <span className="tag">{q.diem}đ</span>
                </div>
                <div className="question-content">
                  Câu {i + 1}. {q.noiDung}
                </div>
                {q.hinhVe ? <GraphPreview hinhVe={q.hinhVe} revealAnswer /> : null}
                {q.phuongAn ? (
                  <div className="options-grid">
                    {q.phuongAn.map((opt, idx) => (
                      <div
                        key={idx}
                        className={idx === q.dapAnDung ? "correct" : ""}
                        style={{
                          textDecoration:
                            idx === chon && idx !== q.dapAnDung ? "line-through" : undefined,
                        }}
                      >
                        {LETTERS[idx]}. {opt}
                        {idx === chon ? " (bạn chọn)" : ""}
                      </div>
                    ))}
                  </div>
                ) : null}
                {q.loiGiai ? <div className="solution-box">{q.loiGiai}</div> : null}
              </div>
            );
          })}
        </div>

        <h2>Phần tự luận</h2>
        <p className="lede">
          Đáp số bạn ghi đã được gửi cho giáo viên chấm. Dưới đây là lời giải tham khảo.
        </p>
        <div className="stack">
          {exam.tuLuan.map((q, i) => (
            <div key={q.id} className="question-card">
              <div className="question-content">
                Câu {i + 1} ({q.diem}đ). {q.noiDung}
              </div>
              {q.hinhHoc ? <HinhHocPreview hinhHoc={q.hinhHoc} /> : null}
              {q.ySteps ? (
                <div className="stack" style={{ marginTop: 8 }}>
                  {q.ySteps.map((s, si) => (
                    <div key={si}>
                      <b>{s.nhan}</b> {s.noiDung}
                    </div>
                  ))}
                </div>
              ) : null}
              {tlAnswers[i] ? (
                <p style={{ marginTop: 8 }}>
                  <i>Đáp số bạn ghi: {tlAnswers[i]}</i>
                </p>
              ) : null}
              <details>
                <summary>Xem lời giải tham khảo</summary>
                <div className="solution-box">
                  {q.loiGiai}
                  {q.ySteps?.map((s, si) => (
                    <div key={si} style={{ marginTop: si === 0 ? 0 : 8 }}>
                      <b>{s.nhan}</b> {s.loiGiai}
                    </div>
                  ))}
                </div>
              </details>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="stack de-serif">
      <div className="card">
        <div className="field" style={{ maxWidth: 320 }}>
          <label>Họ và tên học sinh</label>
          <input value={hoTen} onChange={(e) => setHoTen(e.target.value)} placeholder="Nhập họ tên..." />
        </div>
      </div>

      <h2>Phần I. Trắc nghiệm khách quan</h2>
      <div className="stack">
        {exam.tracNghiem.map((q, i) => (
          <div key={q.id} className="question-card">
            <div className="question-content">
              Câu {i + 1}. {q.noiDung}
            </div>
            {q.hinhVe ? <GraphPreview hinhVe={q.hinhVe} /> : null}
            {q.phuongAn ? (
              <div className="options-grid">
                {q.phuongAn.map((opt, idx) => (
                  <label
                    key={idx}
                    className={`option-label${tnAnswers[i] === idx ? " selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name={`tn-${i}`}
                      checked={tnAnswers[i] === idx}
                      onChange={() => {
                        const next = [...tnAnswers];
                        next[i] = idx;
                        setTnAnswers(next);
                      }}
                    />
                    {LETTERS[idx]}. {opt}
                  </label>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <h2>Phần II. Tự luận</h2>
      <p className="lede">
        Trình bày lời giải đầy đủ ra giấy. Ở đây chỉ cần ghi đáp số cuối cùng để giáo
        viên tham khảo khi chấm.
      </p>
      <div className="stack">
        {exam.tuLuan.map((q, i) => (
          <div key={q.id} className="question-card">
            <div className="question-content">
              Câu {i + 1} ({q.diem}đ). {q.noiDung}
            </div>
            {q.hinhHoc ? <HinhHocPreview hinhHoc={q.hinhHoc} /> : null}
            {q.ySteps ? (
              <div className="stack" style={{ marginTop: 8 }}>
                {q.ySteps.map((s, si) => (
                  <div key={si}>
                    <b>{s.nhan}</b> {s.noiDung}
                  </div>
                ))}
              </div>
            ) : null}
            <div className="field" style={{ marginTop: 8 }}>
              <label>Đáp số của bạn</label>
              <input
                value={tlAnswers[i]}
                onChange={(e) => {
                  const next = [...tlAnswers];
                  next[i] = e.target.value;
                  setTlAnswers(next);
                }}
              />
            </div>
            <div className="field" style={{ marginTop: 8 }}>
              <label>Hoặc tải ảnh bài làm</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={async (e) => {
                  if (!e.target.files) return;
                  const files = Array.from(e.target.files);
                  const promises = files.map((file) => {
                    return new Promise<string>((resolve) => {
                      const reader = new FileReader();
                      reader.onload = (ev) => resolve(ev.target?.result as string);
                      reader.readAsDataURL(file);
                    });
                  });
                  const base64s = await Promise.all(promises);
                  setTlImages((prev) => {
                    const next = [...prev];
                    next[i] = [...next[i], ...base64s];
                    return next;
                  });
                }}
              />
              {tlImages[i].length > 0 && (
                <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                  {tlImages[i].map((img, idx) => (
                    <div key={idx} style={{ position: "relative" }}>
                      <img
                        src={img}
                        alt="Bài làm"
                        style={{ height: 100, borderRadius: 4, objectFit: "cover" }}
                      />
                      <button
                        className="btn"
                        style={{ position: "absolute", top: 2, right: 2, padding: "2px 6px", fontSize: 12 }}
                        onClick={() => {
                          setTlImages((prev) => {
                            const next = [...prev];
                            next[i] = next[i].filter((_, imgIdx) => imgIdx !== idx);
                            return next;
                          });
                        }}
                      >
                        X
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {error ? <p className="warn">{error}</p> : null}
      <div>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Đang nộp bài..." : "Nộp bài"}
        </button>
      </div>
    </div>
  );
}
