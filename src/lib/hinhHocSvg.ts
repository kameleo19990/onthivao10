import { HinhHocSpec } from "./types";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const LABEL_OFFSET: Record<string, [number, number]> = {
  top: [0, -10],
  bottom: [0, 16],
  left: [-14, 4],
  right: [8, 4],
};

export function buildHinhHocSvg(
  spec: HinhHocSpec,
  opts?: { width?: number; height?: number }
): string {
  const width = opts?.width ?? 300;
  const height = opts?.height ?? 260;
  const pad = 30;

  const byLabel = new Map(spec.diem.map((p) => [p.label, p]));

  const xs = spec.diem.map((p) => p.x);
  const ys = spec.diem.map((p) => p.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const rangeX = xMax - xMin || 1;
  const rangeY = yMax - yMin || 1;
  const scale = Math.min((width - 2 * pad) / rangeX, (height - 2 * pad) / rangeY);

  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;

  // math y-up -> svg y-down, centered in viewBox
  const toSvgX = (x: number) => width / 2 + (x - cx) * scale;
  const toSvgY = (y: number) => height / 2 - (y - cy) * scale;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
  );
  parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="white" />`);

  (spec.duongTron ?? []).forEach((dt) => {
    const tam = byLabel.get(dt.tam);
    const diemTren = byLabel.get(dt.diemTren);
    if (!tam || !diemTren) return;
    const r = Math.hypot(diemTren.x - tam.x, diemTren.y - tam.y) * scale;
    parts.push(
      `<circle cx="${toSvgX(tam.x)}" cy="${toSvgY(tam.y)}" r="${r}" fill="none" stroke="#2E5C47" stroke-width="1.5" ${
        dt.net === "dashed" ? 'stroke-dasharray="4 3"' : ""
      } />`
    );
  });

  (spec.doan ?? []).forEach((d) => {
    const a = byLabel.get(d.tu);
    const b = byLabel.get(d.den);
    if (!a || !b) return;
    parts.push(
      `<line x1="${toSvgX(a.x)}" y1="${toSvgY(a.y)}" x2="${toSvgX(b.x)}" y2="${toSvgY(b.y)}" stroke="#333" stroke-width="1.3" ${
        d.net === "dashed" ? 'stroke-dasharray="4 3"' : ""
      } />`
    );
  });

  spec.diem.forEach((p) => {
    const sx = toSvgX(p.x);
    const sy = toSvgY(p.y);
    const [ox, oy] = LABEL_OFFSET[p.viTriNhan ?? "top"];
    parts.push(`<circle cx="${sx}" cy="${sy}" r="2.8" fill="#1c2321" />`);
    parts.push(
      `<text x="${sx + ox}" y="${sy + oy}" font-size="13" fill="#1c2321" text-anchor="middle">${escapeXml(
        p.label
      )}</text>`
    );
  });

  parts.push(`</svg>`);
  return parts.join("");
}
