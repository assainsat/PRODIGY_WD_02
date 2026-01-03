
import { GoogleGenAI, Type } from "@google/genai";

export async function getPerformanceInsights(laps: number[]): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const lapStrings = laps.map((l, i) => `Lap ${i + 1}: ${(l / 1000).toFixed(2)}s`).join(", ");
  const prompt = `Act as a professional performance coach. I have a set of lap times from a workout: ${lapStrings}. Analyze these times. Identify patterns (consistency, fatigue, or improvement) and give a short, punchy 2-sentence motivational coaching tip. Keep the response concise and encouraging.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text || "Keep pushing! Every second counts toward your progress.";
  } catch (error) {
    console.error("Gemini Insights Error:", error);
    return "Great consistency today. Focus on maintaining a steady rhythm for your next set.";
  }
}
