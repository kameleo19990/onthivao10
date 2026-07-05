import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { questions, studentAnswers, studentImages } = body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Chưa cấu hình GEMINI_API_KEY" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    // Construct the prompt
    let promptText = `Bạn là một giáo viên dạy Toán. Dưới đây là bài làm tự luận của một học sinh cho bài thi Toán vào lớp 10.
Bài làm có thể bao gồm văn bản và cả hình ảnh chụp bài viết tay.
Nhiệm vụ của bạn là đọc hiểu chữ viết tay, phân tích các bước giải và chấm điểm cho từng câu hỏi dựa trên Hướng dẫn chấm (Barem).
Hãy trả về kết quả dưới định dạng JSON theo đúng schema sau:
{
  "diemTuLuan": [diểm_câu_1, điểm_câu_2, ...],
  "nhanXet": "Nhận xét chung về phần tự luận của học sinh, chỉ ra điểm tốt và những lỗi sai phổ biến (nếu có)"
}

Dữ liệu:
`;

    const contentsParts: any[] = [];
    
    questions.forEach((q: any, i: number) => {
      let qText = `\n--- Câu ${i + 1} (Tối đa ${q.diem}đ) ---\n`;
      qText += `Nội dung: ${q.noiDung}\n`;
      qText += `Đáp án chuẩn / Barem:\n${q.loiGiai || ""}\n`;
      if (q.ySteps) {
        q.ySteps.forEach((step: any) => {
          qText += `  + ${step.nhan}: ${step.loiGiai} (${step.diem}đ)\n`;
        });
      }
      const studentAns = studentAnswers[i] || "";
      qText += `\nBài làm của học sinh:\n${studentAns ? studentAns : "Không có văn bản."}\n`;
      promptText += qText;

      // Handle images for this question
      if (studentImages && studentImages[i] && studentImages[i].length > 0) {
        promptText += `\n(Hình ảnh bài làm câu ${i + 1} được đính kèm bên dưới)\n`;
      }
    });

    contentsParts.push({ text: promptText });

    // Append image parts
    questions.forEach((q: any, i: number) => {
      if (studentImages && studentImages[i] && studentImages[i].length > 0) {
        studentImages[i].forEach((imgPath: string) => {
          try {
            const cleanPath = imgPath.startsWith("/") ? imgPath.slice(1) : imgPath;
            const fullPath = path.join(process.cwd(), "public", cleanPath);
            const buffer = fs.readFileSync(fullPath);
            const mimeType = imgPath.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
            contentsParts.push({
              inlineData: {
                data: buffer.toString("base64"),
                mimeType: mimeType
              }
            });
          } catch (e) {
            console.error("Lỗi đọc ảnh:", imgPath, e);
          }
        });
      }
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contentsParts,
      config: {
        responseMimeType: "application/json",
      },
    });

    let text = response.text || "{}";
    
    // Parse the JSON directly
    let parsedResult = null;
    try {
      parsedResult = JSON.parse(text);
    } catch (e) {
      console.error("Lỗi parse JSON từ AI:", text);
      return NextResponse.json(
        { error: "AI trả về dữ liệu không hợp lệ" },
        { status: 500 }
      );
    }

    return NextResponse.json(parsedResult);
  } catch (error: any) {
    console.error("Lỗi khi tự động chấm bài:", error);
    return NextResponse.json(
      { error: "Lỗi hệ thống khi gọi AI" },
      { status: 500 }
    );
  }
}
