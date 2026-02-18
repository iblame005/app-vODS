
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GeminiService = {
  analyzeFood: async (query: string) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Você é um nutricionista esportivo rigoroso. Analise: "${query}".
        REGRAS DE CÁLCULO:
        1. Se o usuário não especificar a quantidade, assuma uma porção padrão de restaurante (ex: 150g arroz, 100g feijão, 120g proteína).
        2. Itens "FRITOS" ou "EMPANADOS" devem ter acréscimo de 150-200kcal pela gordura.
        3. Um prato de "Arroz, feijão e frango frito" deve girar em torno de 650-800kcal.
        Retorne APENAS um JSON: {"name": "string", "calories": number, "protein": number, "carbs": number, "fat": number, "tips": ["string"]}.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fat: { type: Type.NUMBER },
              tips: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["name", "calories", "protein", "carbs", "fat", "tips"]
          },
        },
      });

      const text = response.text;
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch ? jsonMatch[0] : text);
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Falha ao analisar alimento.");
    }
  },

  // Fix: Added missing editImage method used in GalleryModule.tsx
  // Uses gemini-2.5-flash-image to process text prompt alongside an image
  editImage: async (base64Image: string, prompt: string): Promise<string> => {
    try {
      // Extract the MIME type and raw base64 data from the data URL
      const matches = base64Image.match(/^data:([^;]+);base64,(.+)$/);
      const mimeType = matches ? matches[1] : 'image/png';
      const data = matches ? matches[2] : base64Image;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: data,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      // Iterate through candidates and parts to find the generated image data
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          }
        }
      }
      
      throw new Error("Nenhuma imagem retornada pelo modelo.");
    } catch (error) {
      console.error("Gemini Image Editing Error:", error);
      throw new Error("Falha ao editar imagem com IA.");
    }
  }
};
