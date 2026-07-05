"use client";

import { useRef, useState } from "react";
import { createQuestionAction } from "@/lib/actions";
import { CHUYEN_DE_LIST, MUC_DO_LABEL } from "@/lib/types";

export default function QuestionForm() {
  const [loaiCau, setLoaiCau] = useState<"TN" | "TuLuan">("TN");
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      className="card stack"
      action={async (formData) => {
        await createQuestionAction(formData);
        formRef.current?.reset();
      }}
    >
      <div className="grid-4">
        <div className="field">
          <label>Loại câu</label>
          <select
            name="loaiCau"
            value={loaiCau}
            onChange={(e) => setLoaiCau(e.target.value as "TN" | "TuLuan")}
          >
            <option value="TN">Trắc nghiệm</option>
            <option value="TuLuan">Tự luận</option>
          </select>
        </div>
        <div className="field">
          <label>Chuyên đề</label>
          <select name="chuyenDe" defaultValue={CHUYEN_DE_LIST[0]}>
            {CHUYEN_DE_LIST.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Mức độ</label>
          <select name="mucDo" defaultValue="NB">
            {Object.entries(MUC_DO_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Điểm</label>
          <input name="diem" type="number" step="0.05" defaultValue="0.25" required />
        </div>
      </div>

      <div className="field">
        <label>Nội dung câu hỏi</label>
        <textarea name="noiDung" required placeholder="Nhập đề bài..." />
      </div>

      {loaiCau === "TN" ? (
        <>
          <div className="grid-2">
            <div className="field">
              <label>Phương án A</label>
              <input name="phuongAnA" required />
            </div>
            <div className="field">
              <label>Phương án B</label>
              <input name="phuongAnB" required />
            </div>
            <div className="field">
              <label>Phương án C</label>
              <input name="phuongAnC" required />
            </div>
            <div className="field">
              <label>Phương án D</label>
              <input name="phuongAnD" required />
            </div>
          </div>
          <div className="field" style={{ maxWidth: 200 }}>
            <label>Đáp án đúng</label>
            <select name="dapAnDung" defaultValue="0">
              <option value="0">A</option>
              <option value="1">B</option>
              <option value="2">C</option>
              <option value="3">D</option>
            </select>
          </div>
        </>
      ) : null}

      <div className="field">
        <label>Lời giải / hướng dẫn chấm</label>
        <textarea name="loiGiai" placeholder="Nhập lời giải..." />
      </div>

      <div className="field">
        <label>Nguồn (tuỳ chọn)</label>
        <input name="nguon" placeholder="Ví dụ: Sở GD&ĐT Phú Thọ 2026-2027" />
      </div>

      <div>
        <button className="btn btn-primary" type="submit">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Thêm vào ngân hàng
        </button>
      </div>
    </form>
  );
}
