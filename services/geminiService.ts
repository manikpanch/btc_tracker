
import { GoogleGenAI, Type } from "@google/genai";
import { MarketAnalysis } from "../types";

export const analyzePriceMovement = async (
  currentPrice: number,
  basePrice: number,
  history: number[]
): Promise<MarketAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const priceChange = ((currentPrice - basePrice) / basePrice) * 100;
  
  const prompt = `
    Analyze the current Bitcoin price movement. 
    Baseline Price: $${basePrice.toLocaleString()}
    Current Price: $${currentPrice.toLocaleString()}
    Percentage Change: ${priceChange.toFixed(2)}%
    Last 10 ticks: ${history.slice(-10).join(', ')}

    Provide a professional market analysis including sentiment and a short recommendation.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            sentiment: { 
              type: Type.STRING, 
              description: "One word: Bullish, Bearish, or Neutral" 
            },
            recommendation: { type: Type.STRING }
          },
          required: ["summary", "sentiment", "recommendation"]
        }
      }
    });

    return JSON.parse(response.text.trim()) as MarketAnalysis;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      summary: "Unable to reach AI strategist at this moment.",
      sentiment: "Neutral",
      recommendation: "Monitor technical support levels manually."
    };
  }
};
