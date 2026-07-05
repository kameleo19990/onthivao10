import { HinhHocSpec } from "@/lib/types";
import { buildHinhHocSvg } from "@/lib/hinhHocSvg";

export default function HinhHocPreview({ hinhHoc }: { hinhHoc: HinhHocSpec }) {
  const svg = buildHinhHocSvg(hinhHoc);
  return (
    <div style={{ margin: "8px 0", maxWidth: 300 }} dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
