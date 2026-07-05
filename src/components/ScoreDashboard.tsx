"use client";

import { Submission } from "@/lib/types";
import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

export default function ScoreDashboard({ submissions }: { submissions: Submission[] }) {
  const graded = useMemo(() => submissions.filter((s) => s.trangThai === "DA_CHAM"), [submissions]);

  const stats = useMemo(() => {
    let max = 0;
    let sum = 0;
    
    // For Pie Chart (Giỏi, Khá, Trung bình, Yếu)
    let gioi = 0, kha = 0, tb = 0, yeu = 0;
    
    // For Bar Chart (Phổ điểm 0-1, 1-2, 2-3... 9-10)
    // Indexes: 0 -> 0-1, 1 -> 1-2, ..., 9 -> 9-10
    const distribution = Array(10).fill(0);

    graded.forEach((s) => {
      const total = s.diemTracNghiem + (s.tongDiemTuLuan || 0);
      sum += total;
      if (total > max) max = total;

      if (total >= 8) gioi++;
      else if (total >= 6.5) kha++;
      else if (total >= 5) tb++;
      else yeu++;

      // calculate bin for total score
      let bin = Math.floor(total);
      if (bin === 10) bin = 9; // 10 belongs to 9-10 bin
      distribution[bin]++;
    });

    const avg = graded.length > 0 ? sum / graded.length : 0;

    return {
      count: graded.length,
      max,
      avg,
      pieData: [
        { name: "Giỏi (8-10)", value: gioi, color: "#2da44e" },
        { name: "Khá (6.5-8)", value: kha, color: "#0969da" },
        { name: "Trung bình (5-6.5)", value: tb, color: "#bf8700" },
        { name: "Yếu (<5)", value: yeu, color: "#cf222e" },
      ].filter(d => d.value > 0), // only show categories with data
      barData: distribution.map((count, i) => ({
        range: `${i}-${i + 1}`,
        count,
      })),
    };
  }, [graded]);

  if (graded.length === 0) return null;

  return (
    <div className="card stack" style={{ marginBottom: 32 }}>
      <h2 style={{ marginTop: 0 }}>Thống kê chất lượng ({stats.count} bài đã chấm)</h2>
      
      <div className="grid-2">
        <div className="card" style={{ backgroundColor: "#f6f8fa" }}>
          <p style={{ margin: 0, color: "var(--color-fg-muted)" }}>Điểm trung bình</p>
          <h3 style={{ margin: 0, fontSize: "2rem" }}>{stats.avg.toFixed(2)}</h3>
        </div>
        <div className="card" style={{ backgroundColor: "#f6f8fa" }}>
          <p style={{ margin: 0, color: "var(--color-fg-muted)" }}>Điểm cao nhất</p>
          <h3 style={{ margin: 0, fontSize: "2rem" }}>{stats.max.toFixed(2)}</h3>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <div style={{ height: 320 }}>
          <h3 style={{ textAlign: "center", marginBottom: 16 }}>Tỷ lệ học lực</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
              >
                {stats.pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{ height: 320 }}>
          <h3 style={{ textAlign: "center", marginBottom: 16 }}>Phổ điểm chi tiết</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#0969da" name="Số lượng học sinh" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
