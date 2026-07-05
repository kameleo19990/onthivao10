"use client";

import { useState } from "react";
import { CauHoi, CHUYEN_DE_LIST, MUC_DO_LABEL } from "@/lib/types";
import { deleteQuestionAction, updateQuestionAction } from "@/lib/actions";
import GraphPreview from "./GraphPreview";
import HinhHocPreview from "./HinhHocPreview";

const LETTERS = ["A", "B", "C", "D"];

export default function QuestionList({ questions }: { questions: CauHoi[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (questions.length === 0) {
    return <div className="empty">Không có câu hỏi nào khớp bộ lọc.</div>;
  }

  return (
    <div className="stack de-serif">
      {questions.map((q) => (
        <div key={q.id} className="question-card">
          <div className="question-meta">
            <span className="tag">{q.chuyenDe}</span>
            <span className="tag">{MUC_DO_LABEL[q.mucDo]}</span>
            <span className="tag tag-red">{q.loaiCau === "TN" ? "Trắc nghiệm" : "Tự luận"}</span>
            <span className="tag">{q.diem}đ</span>
            {q.nguon ? <span style={{ fontSize: 12, color: "var(--ink-soft)" }}>{q.nguon}</span> : null}
          </div>

          {editingId === q.id ? (
            <EditForm question={q} onDone={() => setEditingId(null)} />
          ) : (
            <>
              <div className="question-content">{q.noiDung}</div>

              {q.hinhVe ? <GraphPreview hinhVe={q.hinhVe} revealAnswer /> : null}
              {q.hinhHoc ? <HinhHocPreview hinhHoc={q.hinhHoc} /> : null}

              {q.phuongAn ? (
                <div className="options-grid">
                  {q.phuongAn.map((opt, i) => (
                    <div key={i} className={i === q.dapAnDung ? "correct" : ""}>
                      {LETTERS[i]}. {opt}
                    </div>
                  ))}
                </div>
              ) : null}

              {q.ySteps ? (
                <div className="stack" style={{ marginTop: 8 }}>
                  {q.ySteps.map((s, i) => (
                    <div key={i}>
                      <b>
                        {s.nhan} ({s.diem}đ)
                      </b>{" "}
                      {s.noiDung}
                    </div>
                  ))}
                </div>
              ) : null}

              {q.loiGiai || q.ySteps ? (
                <details>
                  <summary>Xem lời giải</summary>
                  <div className="solution-box">
                    {q.loiGiai}
                    {q.ySteps?.map((s, i) => (
                      <div key={i} style={{ marginTop: i === 0 ? 0 : 8 }}>
                        <b>{s.nhan}</b> {s.loiGiai}
                      </div>
                    ))}
                  </div>
                </details>
              ) : null}

              <div className="row" style={{ marginTop: 10 }}>
                <button className="btn" onClick={() => setEditingId(q.id)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  Sửa
                </button>
                <form action={deleteQuestionAction}>
                  <input type="hidden" name="id" value={q.id} />
                  <button className="btn btn-danger" type="submit">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    Xoá
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function EditForm({ question, onDone }: { question: CauHoi; onDone: () => void }) {
  return (
    <form
      className="stack"
      action={async (formData) => {
        await updateQuestionAction(formData);
        onDone();
      }}
    >
      <input type="hidden" name="id" value={question.id} />
      <input type="hidden" name="loaiCau" value={question.loaiCau} />

      <div className="grid-2">
        <div className="field">
          <label>Chuyên đề</label>
          <select name="chuyenDe" defaultValue={question.chuyenDe}>
            {CHUYEN_DE_LIST.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Mức độ</label>
          <select name="mucDo" defaultValue={question.mucDo}>
            {Object.entries(MUC_DO_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Điểm</label>
        <input name="diem" type="number" step="0.05" defaultValue={question.diem} required />
      </div>

      <div className="field">
        <label>Nội dung</label>
        <textarea name="noiDung" defaultValue={question.noiDung} required />
      </div>

      {question.loaiCau === "TN" ? (
        <>
          <div className="grid-2">
            {LETTERS.map((letter, i) => (
              <div className="field" key={letter}>
                <label>Phương án {letter}</label>
                <input
                  name={`phuongAn${letter}`}
                  defaultValue={question.phuongAn?.[i] ?? ""}
                  required
                />
              </div>
            ))}
          </div>
          <div className="field" style={{ maxWidth: 200 }}>
            <label>Đáp án đúng</label>
            <select name="dapAnDung" defaultValue={String(question.dapAnDung ?? 0)}>
              {LETTERS.map((letter, i) => (
                <option key={letter} value={i}>
                  {letter}
                </option>
              ))}
            </select>
          </div>
        </>
      ) : null}

      <div className="field">
        <label>Lời giải</label>
        <textarea name="loiGiai" defaultValue={question.loiGiai ?? ""} />
      </div>

      <div className="field">
        <label>Nguồn</label>
        <input name="nguon" defaultValue={question.nguon ?? ""} />
      </div>

      {question.ySteps ? (
        <p className="warn">
          Câu hỏi này có nhiều ý nhỏ (a, b, c...) — form rút gọn chỉ sửa được thông tin
          chung. Sửa nội dung từng ý trực tiếp trong file src/data/questions.json.
        </p>
      ) : null}

      <div className="row">
        <button className="btn btn-primary" type="submit">
          Lưu
        </button>
        <button className="btn" type="button" onClick={onDone}>
          Huỷ
        </button>
      </div>
    </form>
  );
}
