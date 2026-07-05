import { readQuestions } from "@/lib/questionStore";
import { CHUYEN_DE_LIST, MUC_DO_LABEL } from "@/lib/types";
import QuestionForm from "./QuestionForm";
import QuestionList from "./QuestionList";
import { requireAuth } from "@/lib/authHelper";

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ chuyenDe?: string; mucDo?: string; loaiCau?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;
  const all = readQuestions();

  const filtered = all.filter((q) => {
    if (params.chuyenDe && q.chuyenDe !== params.chuyenDe) return false;
    if (params.mucDo && q.mucDo !== params.mucDo) return false;
    if (params.loaiCau && q.loaiCau !== params.loaiCau) return false;
    return true;
  });

  return (
    <div className="stack">
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ background: "var(--accent-soft)", color: "var(--accent)", padding: 8, borderRadius: 8, display: "flex" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg>
          </div>
          <h1 style={{ margin: 0 }}>Ngân hàng câu hỏi</h1>
        </div>
        <p className="lede" style={{ marginTop: 12 }}>
          {all.length} câu hỏi trong ngân hàng. Lọc theo chuyên đề, mức độ, loại câu để
          kiểm tra độ phủ trước khi tạo đề.
        </p>
      </div>

      <div className="card" style={{ padding: "16px 24px", marginBottom: "32px", display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap", backgroundColor: "var(--surface)", border: "1px solid var(--line)" }}>
        <form style={{ display: "flex", gap: "12px", width: "100%", flexWrap: "wrap" }}>
          <select name="chuyenDe" defaultValue={params.chuyenDe ?? ""} style={{ flex: "1 1 200px" }}>
            <option value="">Tất cả chuyên đề</option>
            {CHUYEN_DE_LIST.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select name="mucDo" defaultValue={params.mucDo ?? ""} style={{ flex: "1 1 150px" }}>
            <option value="">Tất cả mức độ</option>
            {Object.entries(MUC_DO_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select name="loaiCau" defaultValue={params.loaiCau ?? ""} style={{ flex: "1 1 150px" }}>
            <option value="">TN &amp; Tự luận</option>
            <option value="TN">Trắc nghiệm</option>
            <option value="TuLuan">Tự luận</option>
          </select>
          <button className="btn btn-primary" type="submit" style={{ padding: "0 24px" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
            Lọc kết quả
          </button>
        </form>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, marginTop: 40 }}>
        <div style={{ background: "var(--accent-soft)", color: "var(--accent)", padding: 8, borderRadius: 8, display: "flex" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </div>
        <h2 style={{ margin: 0 }}>Thêm câu hỏi mới</h2>
      </div>
      <QuestionForm />

      <h2>
        Danh sách ({filtered.length}/{all.length})
      </h2>
      <QuestionList questions={filtered} />
    </div>
  );
}
