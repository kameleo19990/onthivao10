import { GraphCurve, GraphPoint, GraphSpec } from "./types";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function evalCurve(curve: GraphCurve, x: number): number {
  if (curve.loai === "parabol") {
    return curve.a * x * x + (curve.b ?? 0) * x + (curve.c ?? 0);
  }
  return curve.heSoGoc * x + curve.hangSo;
}

function niceStep(range: number, targetTicks: number): number {
  const raw = range / targetTicks;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  let step: number;
  if (norm < 1.5) step = 1;
  else if (norm < 3) step = 2;
  else if (norm < 7) step = 5;
  else step = 10;
  return step * mag;
}

function formatTick(v: number): string {
  const rounded = Math.round(v * 1000) / 1000;
  return String(rounded).replace("-", "−");
}

function computeBounds(spec: GraphSpec) {
  if (
    spec.xMin !== undefined &&
    spec.xMax !== undefined &&
    spec.yMin !== undefined &&
    spec.yMax !== undefined
  ) {
    return { xMin: spec.xMin, xMax: spec.xMax, yMin: spec.yMin, yMax: spec.yMax };
  }

  const xs: number[] = [0];
  const ys: number[] = [0];
  (spec.diem ?? []).forEach((p) => {
    xs.push(p.x);
    ys.push(p.y);
  });

  const xMin = spec.xMin ?? Math.min(...xs) - 1;
  const xMax = spec.xMax ?? Math.max(...xs) + 1;

  spec.duongCong.forEach((curve) => {
    for (let i = 0; i <= 40; i++) {
      const x = xMin + ((xMax - xMin) * i) / 40;
      ys.push(evalCurve(curve, x));
    }
  });

  const yMin = spec.yMin ?? Math.min(...ys) - 1;
  const yMax = spec.yMax ?? Math.max(...ys) + 1;

  return { xMin, xMax, yMin: Math.min(yMin, 0), yMax: Math.max(yMax, 0) };
}

export function buildGraphSvg(
  spec: GraphSpec,
  opts?: { revealAnswer?: boolean; width?: number; height?: number }
): string {
  const width = opts?.width ?? 320;
  const height = opts?.height ?? 240;
  const pad = 28;
  const revealAnswer = opts?.revealAnswer ?? false;

  const { xMin, xMax, yMin, yMax } = computeBounds(spec);

  const toSvgX = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (width - 2 * pad);
  const toSvgY = (y: number) => height - pad - ((y - yMin) / (yMax - yMin)) * (height - 2 * pad);

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
  );
  parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="white" />`);

  // Trục Ox, Oy (nếu gốc tọa độ nằm trong phạm vi hiển thị)
  const hasYAxis = xMin <= 0 && xMax >= 0;
  const hasXAxis = yMin <= 0 && yMax >= 0;
  const x0 = hasYAxis ? toSvgX(0) : toSvgX(xMin);
  const y0 = hasXAxis ? toSvgY(0) : toSvgY(yMin);

  if (hasYAxis) {
    parts.push(
      `<line x1="${x0}" y1="${pad}" x2="${x0}" y2="${height - pad}" stroke="#888" stroke-width="1" />`
    );
    parts.push(`<text x="${x0 + 4}" y="${pad + 8}" font-size="11" fill="#555">y</text>`);
  }
  if (hasXAxis) {
    parts.push(
      `<line x1="${pad}" y1="${y0}" x2="${width - pad}" y2="${y0}" stroke="#888" stroke-width="1" />`
    );
    parts.push(`<text x="${width - pad - 8}" y="${y0 - 4}" font-size="11" fill="#555">x</text>`);
  }

  // Bỏ số của vạch chia nếu nhãn của một điểm đánh dấu che gần đúng vị trí đó (tránh chữ chồng lên nhau)
  const diemList = spec.diem ?? [];
  const pointLabelPositions = diemList.map((p) => ({
    x: toSvgX(p.x) + 6,
    y: toSvgY(p.y) - 6,
  }));
  const tickNearPoint = (labelX: number, labelY: number) =>
    pointLabelPositions.some((p) => Math.hypot(p.x - labelX, p.y - labelY) < 20);

  // Vạch chia và số trên trục Ox
  if (hasXAxis) {
    const step = niceStep(xMax - xMin, 6);
    const start = Math.ceil(xMin / step) * step;
    for (let v = start; v <= xMax + 1e-9; v += step) {
      if (Math.abs(v) < step / 1e6) continue; // bỏ qua điểm gốc, ghi riêng là O
      const sx = toSvgX(v);
      parts.push(`<line x1="${sx}" y1="${y0 - 3}" x2="${sx}" y2="${y0 + 3}" stroke="#888" stroke-width="1" />`);
      if (!tickNearPoint(sx, y0 + 15)) {
        parts.push(
          `<text x="${sx}" y="${y0 + 15}" font-size="10" fill="#777" text-anchor="middle">${formatTick(v)}</text>`
        );
      }
    }
  }

  // Vạch chia và số trên trục Oy
  if (hasYAxis) {
    const step = niceStep(yMax - yMin, 5);
    const start = Math.ceil(yMin / step) * step;
    for (let v = start; v <= yMax + 1e-9; v += step) {
      if (Math.abs(v) < step / 1e6) continue;
      const sy = toSvgY(v);
      parts.push(`<line x1="${x0 - 3}" y1="${sy}" x2="${x0 + 3}" y2="${sy}" stroke="#888" stroke-width="1" />`);
      if (!tickNearPoint(x0 - 6, sy + 3)) {
        parts.push(
          `<text x="${x0 - 6}" y="${sy + 3}" font-size="10" fill="#777" text-anchor="end">${formatTick(v)}</text>`
        );
      }
    }
  }

  if (hasXAxis && hasYAxis) {
    parts.push(`<text x="${x0 - 10}" y="${y0 + 12}" font-size="10" fill="#999">O</text>`);
  }

  // Các đường cong
  const colors = ["#2E5C47", "#B5432F"];
  spec.duongCong.forEach((curve, ci) => {
    const steps = 60;
    const coords: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((xMax - xMin) * i) / steps;
      const y = evalCurve(curve, x);
      if (y < yMin - 0.5 || y > yMax + 0.5) continue;
      coords.push(`${toSvgX(x)},${toSvgY(y)}`);
    }
    parts.push(
      `<polyline points="${coords.join(" ")}" fill="none" stroke="${colors[ci % colors.length]}" stroke-width="2" />`
    );
  });

  // Các điểm đánh dấu
  (spec.diem ?? []).forEach((p: GraphPoint) => {
    const cx = toSvgX(p.x);
    const cy = toSvgY(p.y);
    const isCorrect = revealAnswer && p.dapAnDung;
    const color = isCorrect ? "#2E5C47" : "#333";
    parts.push(`<circle cx="${cx}" cy="${cy}" r="3.5" fill="${color}" />`);
    parts.push(
      `<text x="${cx + 6}" y="${cy - 6}" font-size="12" font-weight="${isCorrect ? "bold" : "normal"}" fill="${color}">${escapeXml(p.label)}</text>`
    );
  });

  parts.push(`</svg>`);
  return parts.join("");
}
