import { ExamMatrix } from "./types";

export const MATRIX_PRESETS: ExamMatrix[] = [
  {
    ten: "Chuẩn Phú Thọ (2026-2027)",
    moTa: "12 câu trắc nghiệm (3,0đ) + 6 câu tự luận (7,0đ), theo đúng tỉ lệ đề thi vào 10 Phú Thọ.",
    slots: [
      { chuyenDe: "Phương trình - Hệ phương trình", mucDo: "NB", loaiCau: "TN", soLuong: 2 },
      { chuyenDe: "Phương trình - Hệ phương trình", mucDo: "TH", loaiCau: "TN", soLuong: 2 },
      { chuyenDe: "Rút gọn biểu thức chứa căn", mucDo: "NB", loaiCau: "TN", soLuong: 1 },
      { chuyenDe: "Rút gọn biểu thức chứa căn", mucDo: "TH", loaiCau: "TN", soLuong: 1 },
      { chuyenDe: "Hàm số - Đồ thị", mucDo: "NB", loaiCau: "TN", soLuong: 2 },
      { chuyenDe: "Hình học phẳng", mucDo: "NB", loaiCau: "TN", soLuong: 2 },
      { chuyenDe: "Hình học phẳng", mucDo: "TH", loaiCau: "TN", soLuong: 1 },
      { chuyenDe: "Xác suất - Thống kê", mucDo: "NB", loaiCau: "TN", soLuong: 1 },

      { chuyenDe: "Phương trình - Hệ phương trình", mucDo: "TH", loaiCau: "TuLuan", soLuong: 1 },
      { chuyenDe: "Rút gọn biểu thức chứa căn", mucDo: "TH", loaiCau: "TuLuan", soLuong: 1 },
      { chuyenDe: "Xác suất - Thống kê", mucDo: "TH", loaiCau: "TuLuan", soLuong: 1 },
      { chuyenDe: "Hình học không gian", mucDo: "VD", loaiCau: "TuLuan", soLuong: 1 },
      { chuyenDe: "Toán thực tế", mucDo: "VD", loaiCau: "TuLuan", soLuong: 1 },
      { chuyenDe: "Hình học phẳng", mucDo: "VDC", loaiCau: "TuLuan", soLuong: 1 },
      { chuyenDe: "Bất đẳng thức - Cực trị", mucDo: "VDC", loaiCau: "TuLuan", soLuong: 1 },
    ],
  },
];
