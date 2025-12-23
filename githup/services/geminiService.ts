
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

export class GeminiImageService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generateImage(prompt: string, aspectRatio: AspectRatio = '1:1'): Promise<string> {
    try {
      // Create fresh instance to ensure correct API key usage
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
          },
        },
      });

      // Find the image part in candidates
      if (!response.candidates?.[0]?.content?.parts) {
        throw new Error("Modelden yanıt alınamadı.");
      }

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }

      throw new Error("Görsel verisi bulunamadı.");
    } catch (error: any) {
      console.error("Görsel oluşturma hatası:", error);
      throw new Error(error.message || "Görsel oluşturulurken bir hata oluştu.");
    }
  }
}

export const geminiService = new GeminiImageService();
