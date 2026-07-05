import { getExam, getSubmissionsForExam } from "@/lib/examStore";
import { notFound } from "next/navigation";
import Link from "next/link";
import GradingForm from "./GradingForm";
import { requireAuth } from "@/lib/authHelper";

export default async function ChamBaiPage({
  params,
}: {
  params: Promise<{ examId: string; submissionId: string }>;
}) {
  const { examId, submissionId } = await params;
  
  const exam = getExam(examId);
  const userId = await requireAuth();
  if (!exam || (exam.userId && exam.userId !== userId && userId !== "admin")) {
    notFound();
  }

  const submissions = getSubmissionsForExam(examId);
  const submission = submissions.find((s) => s.id === submissionId);
  if (!submission) notFound();

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <Link href={`/quan-ly/${examId}`} style={{ display: "inline-block", marginBottom: 16 }}>
        &larr; Quay lại danh sách bài nộp
      </Link>
      <h1>Chấm bài: {exam.tenMaTran}</h1>
      
      <GradingForm exam={exam} submission={submission} />
    </div>
  );
}
