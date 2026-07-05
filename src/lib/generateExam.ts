import { CauHoi, ExamMatrix } from "./types";

export interface SlotResult {
  chuyenDe: string;
  mucDo: string;
  loaiCau: string;
  soLuongCanChon: number;
  cauHoiTimThay: CauHoi[];
  thieu: number;
}

export interface GeneratedExam {
  tenMaTran: string;
  tracNghiem: CauHoi[];
  tuLuan: CauHoi[];
  slotResults: SlotResult[];
  tongDiem: number;
  daDu: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateExam(matrix: ExamMatrix, bank: CauHoi[]): GeneratedExam {
  const used = new Set<string>();
  const slotResults: SlotResult[] = [];
  const tracNghiem: CauHoi[] = [];
  const tuLuan: CauHoi[] = [];

  for (const slot of matrix.slots) {
    const candidates = shuffle(
      bank.filter(
        (q) =>
          q.chuyenDe === slot.chuyenDe &&
          q.mucDo === slot.mucDo &&
          q.loaiCau === slot.loaiCau &&
          !used.has(q.id)
      )
    );
    const chosen = candidates.slice(0, slot.soLuong);
    chosen.forEach((q) => used.add(q.id));

    slotResults.push({
      chuyenDe: slot.chuyenDe,
      mucDo: slot.mucDo,
      loaiCau: slot.loaiCau,
      soLuongCanChon: slot.soLuong,
      cauHoiTimThay: chosen,
      thieu: slot.soLuong - chosen.length,
    });

    if (slot.loaiCau === "TN") tracNghiem.push(...chosen);
    else tuLuan.push(...chosen);
  }

  const tongDiem = [...tracNghiem, ...tuLuan].reduce((s, q) => s + q.diem, 0);
  const daDu = slotResults.every((s) => s.thieu === 0);

  return { tenMaTran: matrix.ten, tracNghiem, tuLuan, slotResults, tongDiem, daDu };
}
