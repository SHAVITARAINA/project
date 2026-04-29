import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface PhishingAnalysis {
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  score: number; // 0 to 100
  indicators: {
    type: string;
    description: string;
    severity: 'Low' | 'Medium' | 'High';
  }[];
  verdict: string;
  recommendations: string[];
}

export async function analyzeEmail(subject: string, body: string): Promise<PhishingAnalysis> {
  const prompt = `Analyze the following email for phishing attempts, social engineering, and malicious intent. 
  
  Subject: ${subject}
  Body: ${body}

  Provide a detailed analysis in JSON format including:
  1. riskLevel (Low, Medium, High, Critical)
  2. score (0-100 where 100 is definitely phishing)
  3. indicators (specific red flags found)
  4. verdict (a clear summary statement)
  5. recommendations (what the user should do)`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"] },
          score: { type: Type.NUMBER },
          indicators: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                description: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
              },
              required: ["type", "description", "severity"]
            }
          },
          verdict: { type: Type.STRING },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["riskLevel", "score", "indicators", "verdict", "recommendations"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as PhishingAnalysis;
}
