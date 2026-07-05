"use client";

import { useState } from "react";
import { MATRIX_PRESETS } from "@/lib/matrixPresets";
import { MUC_DO_LABEL } from "@/lib/types";
import { GeneratedExam } from "@/lib/generateExam";
import GraphPreview from "@/app/questions/GraphPreview";
import HinhHocPreview from "@/app/questions/HinhHocPreview";

const LETTERS = ["A", "B", "C", "D"];

export default function GeneratePage() {
  const [matrixIndex, setMatrixIndex] = useState(0);
  const [exam, setExam] = useState<GeneratedExam | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<"exam" | "answer" | "zip" | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedLinks, setSavedLinks] = useState<{ lamBai: string; ketQua: string } | null>(null);

  const [meta, setMeta] = useState({
    soGdDt: "SỞ GIÁO DỤC VÀ ĐÀO TẠO ...",
    truong: "TRƯỜNG ...",
    namHoc: "2026 - 2027",
    thoiGian: "120 phút",
  });

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matrixIndex }),
      });
      const data = await res.json();
      setExam(data);
      setSavedLinks(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload(kind: "exam" | "answer" | "zip") {
    if (!exam) return;
    setDownloading(kind);
    try {
      const res = await fetch(`/api/export/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exam, meta }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = kind === "exam" ? "de-thi-toan-vao-10.docx" : kind === "answer" ? "dap-an-toan-vao-10.docx" : "Bo-4-Ma-De-Toan.zip";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(null);
    }
  }

  async function handleCreateLink() {
    if (!exam) return;
    setSaving(true);
    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exam, meta }),
      });
      const data = await res.json();
      const origin = window.location.origin;
      setSavedLinks({
        lamBai: `${origin}/lam-bai/${data.id}`,
        ketQua: `${origin}/de/${data.id}/ket-qua`,
      });
    } finally {
      setSaving(false);
    }
  }

  const matrix = MATRIX_PRESETS[matrixIndex];

  return (
    <div className="stack">
      <div>
        <h1>Tạo đề theo ma trận</h1>
        <p className="lede">
          Chọn ma trận, sinh đề từ ngân hàng câu hỏi, rồi tải file Word đề thi và đáp
          án kèm thang điểm.
        </p>
      </div>

      <div className="card stack">
        <div className="field">
          <label>Ma trận đề</label>
          <select
            value={matrixIndex}
            onChange={(e) => {
              setMatrixIndex(Number(e.target.value));
              setExam(null);
            }}
          >
            {MATRIX_PRESETS.map((m, i) => (
              <option key={m.ten} value={i}>
                {m.ten}
              </option>
            ))}
          </select>
          {matrix.moTa ? <p className="lede" style={{ marginTop: 6 }}>{matrix.moTa}</p> : null}
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Sở GD&amp;ĐT</label>
            <input
              value={meta.soGdDt}
              onChange={(e) => setMeta({ ...meta, soGdDt: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Trường / đơn vị</label>
            <input
              value={meta.truong}
              onChange={(e) => setMeta({ ...meta, truong: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Năm học</label>
            <input
              value={meta.namHoc}
              onChange={(e) => setMeta({ ...meta, namHoc: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Thời gian làm bài</label>
            <input
              value={meta.thoiGian}
              onChange={(e) => setMeta({ ...meta, thoiGian: e.target.value })}
            />
          </div>
        </div>

        <div>
          <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
            {loading ? "Đang tạo đề..." : "Tạo đề"}
          </button>
        </div>
      </div>

      {exam ? (
        <>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Độ phủ theo ma trận</h2>
            <div className="stack">
              <div className="slot-row head">
                <span>Chuyên đề</span>
                <span>Mức độ</span>
                <span>Loại câu</span>
                <span>Cần / Có</span>
                <span></span>
              </div>
              {exam.slotResults.map((s, i) => (
                <div className="slot-row" key={i}>
                  <span>{s.chuyenDe}</span>
                  <span>{MUC_DO_LABEL[s.mucDo as keyof typeof MUC_DO_LABEL]}</span>
                  <span>{s.loaiCau === "TN" ? "Trắc nghiệm" : "Tự luận"}</span>
                  <span>
                    {s.soLuongCanChon} / {s.cauHoiTimThay.length}
                  </span>
                  <span>{s.thieu > 0 ? <span className="warn">Thiếu {s.thieu}</span> : "✓"}</span>
                </div>
              ))}
            </div>
            {!exam.daDu ? (
              <p className="warn" style={{ marginTop: 10 }}>
                Ngân hàng câu hỏi chưa đủ cho một vài ô trong ma trận — hãy thêm câu hỏi
                vào Ngân hàng câu hỏi cho các chuyên đề/mức độ còn thiếu ở trên.
              </p>
            ) : (
              <p className="lede" style={{ marginTop: 10, marginBottom: 0 }}>
                Đủ câu hỏi cho toàn bộ ma trận. Tổng điểm: <b>{exam.tongDiem.toFixed(2)}</b>
              </p>
            )}
          </div>

          <div className="row" style={{ flexWrap: "wrap", gap: "8px" }}>
            <button
              className="btn btn-primary"
              onClick={() => handleDownload("exam")}
              disabled={downloading !== null}
            >
              {downloading === "exam" ? "Đang xuất..." : "Tải đề thi (.docx)"}
            </button>
            <button
              className="btn"
              onClick={() => handleDownload("answer")}
              disabled={downloading !== null}
            >
              {downloading === "answer" ? "Đang xuất..." : "Tải đáp án (.docx)"}
            </button>
            <button
              className="btn"
              style={{ backgroundColor: "#2da44e", color: "white", borderColor: "#2da44e" }}
              onClick={() => handleDownload("zip")}
              disabled={downloading !== null}
            >
              {downloading === "zip" ? "Đang tạo ZIP..." : "Tải bộ 4 mã đề (.zip)"}
            </button>
            <button className="btn" onClick={handleCreateLink} disabled={saving}>
              {saving ? "Đang tạo link..." : "Tạo link cho học sinh làm bài"}
            </button>
          </div>

          {savedLinks ? (
            <div className="card stack">
              <div>
                <label>Link cho học sinh làm bài</label>
                <div className="row">
                  <input
                    readOnly
                    value={savedLinks.lamBai}
                    onFocus={(e) => e.target.select()}
                    style={{ flex: 1, minWidth: 200 }}
                  />
                  <button
                    className="btn"
                    onClick={() => navigator.clipboard.writeText(savedLinks.lamBai)}
                  >
                    Sao chép
                  </button>
                </div>
              </div>
              <div>
                <label>Link giáo viên xem kết quả</label>
                <div className="row">
                  <input
                    readOnly
                    value={savedLinks.ketQua}
                    onFocus={(e) => e.target.select()}
                    style={{ flex: 1, minWidth: 200 }}
                  />
                  <button
                    className="btn"
                    onClick={() => navigator.clipboard.writeText(savedLinks.ketQua)}
                  >
                    Sao chép
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Xem trước đề thi</h2>
            <div className="stack de-serif">
              <div>
                <b>PHẦN I. TRẮC NGHIỆM KHÁCH QUAN ({exam.tracNghiem.reduce((s, q) => s + q.diem, 0).toFixed(2)} điểm)</b>
              </div>
              {exam.tracNghiem.map((q, i) => (
                <div key={q.id}>
                  <div>
                    Câu {i + 1}. {q.noiDung}
                  </div>
                  {q.hinhVe ? <GraphPreview hinhVe={q.hinhVe} /> : null}
                  {q.phuongAn ? (
                    <div className="options-grid">
                      {q.phuongAn.map((opt, idx) => (
                        <div key={idx}>
                          {LETTERS[idx]}. {opt}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}

              <div style={{ marginTop: 12 }}>
                <b>PHẦN II. TỰ LUẬN ({exam.tuLuan.reduce((s, q) => s + q.diem, 0).toFixed(2)} điểm)</b>
              </div>
              {exam.tuLuan.map((q, i) => (
                <div key={q.id}>
                  <div>
                    <b>
                      Câu {i + 1} ({q.diem} điểm).
                    </b>{" "}
                    {q.noiDung}
                  </div>
                  {q.hinhHoc ? <HinhHocPreview hinhHoc={q.hinhHoc} /> : null}
                  {q.ySteps?.map((s, si) => (
                    <div key={si} style={{ paddingLeft: 16 }}>
                      {s.nhan} ({s.diem} điểm) {s.noiDung}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
