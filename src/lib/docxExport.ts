import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import sharp from "sharp";
import { CauHoi } from "./types";
import { GeneratedExam } from "./generateExam";
import { buildGraphSvg } from "./graphSvg";
import { buildHinhHocSvg } from "./hinhHocSvg";

const GRAPH_WIDTH = 320;
const GRAPH_HEIGHT = 240;
const HINH_HOC_WIDTH = 300;
const HINH_HOC_HEIGHT = 260;

async function graphImageParagraph(q: CauHoi): Promise<Paragraph | null> {
  if (!q.hinhVe) return null;
  const svg = buildGraphSvg(q.hinhVe, { width: GRAPH_WIDTH, height: GRAPH_HEIGHT });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Paragraph({
    children: [
      new ImageRun({
        type: "png",
        data: png,
        transformation: { width: GRAPH_WIDTH * 0.7, height: GRAPH_HEIGHT * 0.7 },
      }),
    ],
  });
}

async function hinhHocImageParagraph(q: CauHoi): Promise<Paragraph | null> {
  if (!q.hinhHoc) return null;
  const svg = buildHinhHocSvg(q.hinhHoc, { width: HINH_HOC_WIDTH, height: HINH_HOC_HEIGHT });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Paragraph({
    children: [
      new ImageRun({
        type: "png",
        data: png,
        transformation: { width: HINH_HOC_WIDTH * 0.6, height: HINH_HOC_HEIGHT * 0.6 },
      }),
    ],
  });
}

export interface ExamMeta {
  soGdDt: string;
  truong: string;
  namHoc: string;
  thoiGian: string;
}

const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

function headerTable(meta: ExamMeta, tieuDe: string, maDe?: string) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDER,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 45, type: WidthType.PERCENTAGE },
            borders: NO_BORDER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: meta.soGdDt, bold: true })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: meta.truong, bold: true })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 120 },
                children: [new TextRun({ text: tieuDe, bold: true })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 55, type: WidthType.PERCENTAGE },
            borders: NO_BORDER,
            children: [
              ...(maDe
                ? [
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      children: [new TextRun({ text: `Mã đề: ${maDe}`, bold: true })],
                    }),
                  ]
                : []),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: "KỲ THI TUYỂN SINH VÀO LỚP 10 THPT", bold: true }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: `NĂM HỌC ${meta.namHoc}`, bold: true })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: "ĐỀ THI MÔN: TOÁN", bold: true })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80 },
                children: [
                  new TextRun({ text: `Thời gian làm bài: ${meta.thoiGian}`, italics: true }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

const LETTERS = ["A", "B", "C", "D"];

async function tnParagraphs(
  list: CauHoi[],
  startIndex: number,
  withAnswer: boolean
): Promise<Paragraph[]> {
  const paras: Paragraph[] = [];
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    const num = startIndex + i;
    paras.push(
      new Paragraph({
        spacing: { before: 160 },
        children: [new TextRun({ text: `Câu ${num}. ${q.noiDung}` })],
      })
    );
    const graphPara = await graphImageParagraph(q);
    if (graphPara) paras.push(graphPara);
    if (q.phuongAn) {
      q.phuongAn.forEach((opt, idx) => {
        const isCorrect = withAnswer && idx === q.dapAnDung;
        paras.push(
          new Paragraph({
            indent: { left: 360 },
            children: [
              new TextRun({
                text: `${LETTERS[idx]}. ${opt}`,
                bold: isCorrect,
                color: isCorrect ? "2E5C47" : undefined,
              }),
            ],
          })
        );
      });
    }
  }
  return paras;
}

async function tuLuanParagraphs(
  list: CauHoi[],
  startIndex: number,
  withAnswer: boolean
): Promise<Paragraph[]> {
  const paras: Paragraph[] = [];
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    const num = startIndex + i;
    paras.push(
      new Paragraph({
        spacing: { before: 200 },
        children: [new TextRun({ text: `Câu ${num} (${q.diem} điểm). ${q.noiDung}`, bold: true })],
      })
    );
    const hinhPara = await hinhHocImageParagraph(q);
    if (hinhPara) paras.push(hinhPara);
    if (q.ySteps) {
      q.ySteps.forEach((s) => {
        paras.push(
          new Paragraph({
            indent: { left: 300 },
            spacing: { before: 80 },
            children: [new TextRun({ text: `${s.nhan} (${s.diem} điểm) ${s.noiDung}` })],
          })
        );
        if (withAnswer) {
          paras.push(
            new Paragraph({
              indent: { left: 300 },
              children: [new TextRun({ text: `Lời giải: ${s.loiGiai}`, italics: true, color: "2E5C47" })],
            })
          );
        }
      });
    } else if (withAnswer && q.loiGiai) {
      paras.push(
        new Paragraph({
          indent: { left: 300 },
          children: [new TextRun({ text: `Lời giải: ${q.loiGiai}`, italics: true, color: "2E5C47" })],
        })
      );
    }
  }
  return paras;
}

export async function buildExamDocx(exam: GeneratedExam, meta: ExamMeta, maDe?: string): Promise<Buffer> {
  const tnDiem = exam.tracNghiem.reduce((s, q) => s + q.diem, 0);
  const tlDiem = exam.tuLuan.reduce((s, q) => s + q.diem, 0);
  const tnParas = await tnParagraphs(exam.tracNghiem, 1, false);
  const tlParas = await tuLuanParagraphs(exam.tuLuan, 1, false);

  const doc = new Document({
    styles: { default: { document: { run: { font: "Times New Roman" } } } },
    sections: [
      {
        properties: {},
        children: [
          headerTable(meta, "ĐỀ CHÍNH THỨC", maDe),
          new Paragraph({ spacing: { before: 240 } }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            children: [
              new TextRun({ text: `PHẦN I. TRẮC NGHIỆM KHÁCH QUAN (${tnDiem.toFixed(2)} điểm)` }),
            ],
          }),
          ...tnParas,
          new Paragraph({
            spacing: { before: 280 },
            heading: HeadingLevel.HEADING_2,
            children: [
              new TextRun({ text: `PHẦN II. TỰ LUẬN (${tlDiem.toFixed(2)} điểm)` }),
            ],
          }),
          ...tlParas,
          new Paragraph({
            spacing: { before: 320 },
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: "................... Hết ...................", italics: true })],
          }),
          new Paragraph({
            spacing: { before: 240 },
            children: [new TextRun({ text: "Họ và tên thí sinh: ..................................................... Số báo danh: .........................." })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120 },
            children: [
              new TextRun({ text: "Thí sinh không sử dụng tài liệu. Giám thị coi thi không giải thích gì thêm.", bold: true, italics: true }),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}

export async function buildAnswerDocx(exam: GeneratedExam, meta: ExamMeta, maDe?: string): Promise<Buffer> {
  const tnRows = [
    new TableRow({
      children: ["Câu", ...exam.tracNghiem.map((_, i) => String(i + 1))].map(
        (t) => new TableCell({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, bold: true })] })] })
      ),
    }),
    new TableRow({
      children: ["Đáp án", ...exam.tracNghiem.map((q) => LETTERS[q.dapAnDung ?? 0])].map(
        (t) => new TableCell({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: t })] })] })
      ),
    }),
  ];
  const tlParas = await tuLuanParagraphs(exam.tuLuan, 1, true);

  const doc = new Document({
    styles: { default: { document: { run: { font: "Times New Roman" } } } },
    sections: [
      {
        properties: {},
        children: [
          headerTable(meta, "HƯỚNG DẪN CHẤM", maDe),
          new Paragraph({ spacing: { before: 240 } }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            children: [new TextRun({ text: "PHẦN I. TRẮC NGHIỆM KHÁCH QUAN" })],
          }),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tnRows }),
          new Paragraph({
            spacing: { before: 280 },
            heading: HeadingLevel.HEADING_2,
            children: [new TextRun({ text: "PHẦN II. TỰ LUẬN — LỜI GIẢI & THANG ĐIỂM" })],
          }),
          ...tlParas,
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
