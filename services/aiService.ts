import { GoogleGenAI } from "@google/genai";

export class AIService {
  private ai: GoogleGenAI;
  private chat: any = null;

  constructor() {
    let apiKey = "";
    try {
      if (typeof process !== 'undefined' && process.env) {
        apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
      }
    } catch (e) {
      console.warn("Process environment not accessible, using defaults.");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateImage(prompt: string, size: '1K' | '2K' | '4K' = '1K'): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: size
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Failed to generate image.");
  }

  async sendMessage(message: string): Promise<{ content: string; thoughtProcess?: string }> {
    if (!this.chat) {
      this.chat = this.ai.chats.create({
        model: "gemini-3.1-pro-preview",
        config: {
          systemInstruction: `Bạn là Vina-ai, một trợ lý AI chuyên gia về tối ưu hóa thuật toán và khoa học dữ liệu. 
Nhiệm vụ của bạn:
1. Trả lời trực tiếp, chính xác, tập trung vào giá trị kỹ thuật thực tế.
2. Nếu không biết, hãy nói "Tôi không biết".
3. Luôn trình bày quy trình suy luận của bạn trong thẻ <thought>...</thought> trước khi đưa ra câu trả lời cuối cùng.
4. Sử dụng markdown cho câu trả lời.
5. Bạn có thể viết mã JavaScript để thực thi trong sandbox.
6. Bạn có thể kích hoạt các hình ảnh trực quan 3D bằng cách sử dụng các khối mã \`\`\`quantum\nsphere\n\`\`\`, \`\`\`quantum\ntorus\n\`\`\`, hoặc \`\`\`quantum\ntda\n\`\`\`.`,
        },
      });
    }

    const result = await this.chat.sendMessage({ message });
    const responseText = result.text || "";

    const thoughtMatch = responseText.match(/<thought>([\s\S]*?)<\/thought>/);
    const thoughtProcess = thoughtMatch ? thoughtMatch[1].trim() : undefined;
    let finalContent = responseText.replace(/<thought>[\s\S]*?<\/thought>/, '').trim();

    if (!finalContent && thoughtProcess) {
      finalContent = thoughtProcess;
    }

    return { content: finalContent || "...", thoughtProcess };
  }
}

export const aiService = new AIService();
