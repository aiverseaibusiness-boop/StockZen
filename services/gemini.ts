
import { GoogleGenAI } from "@google/genai";

// Initialize with the API key directly from process.env.API_KEY as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getStockAnalysis(symbol: string, name: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a professional, brief 2-sentence market sentiment analysis for ${name} (${symbol}). Focus on recent industry trends and potential outlook. Be concise and use a professional trading tone.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    // Access the text property directly on the response object
    return response.text || "Analysis unavailable at this moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to fetch AI insights. Check your connection.";
  }
}

export async function getMarketOverview(): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Summarize the current global economic sentiment in one short paragraph for a stock trader. Mention inflation, interest rates, and tech sector performance.",
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    // Access the text property directly on the response object
    return response.text || "Market overview unavailable.";
  } catch (error) {
    return "Global market insights currently offline.";
  }
}
