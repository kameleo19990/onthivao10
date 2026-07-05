export type MucDo = "NB" | "TH" | "VD" | "VDC";

export const MUC_DO_LABEL: Record<MucDo, string> = {
  NB: "Nhận biết",
  TH: "Thông hiểu",
  VD: "Vận dụng",
  VDC: "Vận dụng cao",
};

export type ChuyenDe =
  | "Phương trình - Hệ phương trình"
  | "Rút gọn biểu thức chứa căn"
  | "Hàm số - Đồ thị"
  | "Xác suất - Thống kê"
  | "Hình học không gian"
  | "Toán thực tế"
  | "Hình học phẳng"
  | "Bất đẳng thức - Cực trị";

export const CHUYEN_DE_LIST: ChuyenDe[] = [
  "Phương trình - Hệ phương trình",
  "Rút gọn biểu thức chứa căn",
  "Hàm số - Đồ thị",
  "Xác suất - Thống kê",
  "Hình học không gian",
  "Toán thực tế",
  "Hình học phẳng",
  "Bất đẳng thức - Cực trị",
];

export type LoaiCau = "TN" | "TuLuan";

export interface GraphPoint {
  x: number;
  y: number;
  label: string;
  dapAnDung?: boolean;
}

export type GraphCurve =
  | { loai: "parabol"; a: number; b?: number; c?: number }
  | { loai: "duongThang"; heSoGoc: number; hangSo: number };

export interface GraphSpec {
  duongCong: GraphCurve[];
  diem?: GraphPoint[];
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
}

export interface HinhHocDiem {
  x: number;
  y: number;
  label: string;
  viTriNhan?: "top" | "bottom" | "left" | "right";
}

export interface HinhHocDoan {
  tu: string;
  den: string;
  net?: "dashed";
}

export interface HinhHocDuongTron {
  tam: string;
  diemTren: string;
  net?: "dashed";
}

export interface HinhHocSpec {
  diem: HinhHocDiem[];
  duongTron?: HinhHocDuongTron[];
  doan?: HinhHocDoan[];
}

export interface CauHoi {
  id: string;
  loaiCau: LoaiCau;
  chuyenDe: ChuyenDe;
  mucDo: MucDo;
  diem: number;
  noiDung: string;
  // Trắc nghiệm: 4 phương án, đáp án đúng là chỉ số 0-3
  phuongAn?: [string, string, string, string];
  dapAnDung?: number;
  // Hình vẽ minh hoạ (đồ thị hàm số...), hiển thị trên web và nhúng vào đề Word
  hinhVe?: GraphSpec;
  // Hình vẽ hình học phẳng (đường tròn, tiếp tuyến, tam giác...)
  hinhHoc?: HinhHocSpec;
  // Tự luận: có thể nhiều ý nhỏ (a, b, c...), mỗi ý có lời giải + điểm riêng
  ySteps?: { nhan: string; noiDung: string; loiGiai: string; diem: number }[];
  loiGiai?: string;
  nguon?: string;
}

export interface MatrixSlot {
  chuyenDe: ChuyenDe;
  mucDo: MucDo;
  loaiCau: LoaiCau;
  soLuong: number;
}

export interface ExamMatrix {
  ten: string;
  moTa?: string;
  slots: MatrixSlot[];
}

export interface SavedExam {
  id: string;
  userId?: string;
  taoLuc: string;
  tenMaTran: string;
  meta: { soGdDt: string; truong: string; namHoc: string; thoiGian: string };
  tracNghiem: CauHoi[];
  tuLuan: CauHoi[];
}

export interface Submission {
  id: string;
  examId: string;
  hoTen: string;
  nopLuc: string;
  tracNghiemDapAn: (number | null)[];
  tuLuanDapAn: string[];
  tuLuanImages?: string[][];
  soCauDung: number;
  diemTracNghiem: number;
  tongDiemTracNghiem: number;
  // Grading fields
  diemTuLuan?: number[];
  tongDiemTuLuan?: number;
  nhanXet?: string;
  trangThai?: "CHUA_CHAM" | "DA_CHAM";
}
