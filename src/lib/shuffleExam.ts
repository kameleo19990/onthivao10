import { GeneratedExam } from "./generateExam";

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export function shuffleExam(baseExam: GeneratedExam): GeneratedExam {
  // Deep clone to avoid mutating the original exam
  const exam: GeneratedExam = JSON.parse(JSON.stringify(baseExam));
  
  // Shuffle the multiple choice questions
  exam.tracNghiem = shuffleArray(exam.tracNghiem);
  
  // Shuffle the options within each multiple choice question
  for (const q of exam.tracNghiem) {
    if (q.phuongAn && q.dapAnDung !== undefined) {
      const correctText = q.phuongAn[q.dapAnDung];
      q.phuongAn = shuffleArray(q.phuongAn) as [string, string, string, string];
      q.dapAnDung = q.phuongAn.indexOf(correctText);
    }
  }
  
  return exam;
}
