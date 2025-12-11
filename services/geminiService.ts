import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Category, MedicalInsight } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A professional title for the medical topic."
    },
    summary: {
      type: Type.STRING,
      description: "A concise executive summary of the topic."
    },
    keyPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Essential clinical points or procedure details."
    },
    risks: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Potential complications, side effects, or contraindications."
    },
    advice: {
      type: Type.STRING,
      description: "Professional clinical advice or expert recommendation."
    },
    confidence: {
      type: Type.NUMBER,
      description: "A confidence score between 0.0 and 1.0 indicating the certainty and medical consensus of this information."
    }
  },
  required: ["title", "summary", "keyPoints", "risks", "advice", "confidence"]
};

export const fetchMedicalInsight = async (
  query: string,
  category: string
): Promise<MedicalInsight> => {
  try {
    const prompt = `
      You are a highly experienced Medical Aesthetic Specialist and Consultant. 
      
      User Request: "${query}"
      Selected Category: "${category}"
      
      Please provide a structured clinical response in Simplified Chinese (简体中文). 
      Focus on evidence-based medicine, clinical protocols, safety precautions, and complication management.
      
      If the query is vague, infer the most likely medical context.
      Ensure the tone is professional, objective, and suitable for a doctor/practitioner audience.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for factual consistency
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response generated from AI.");
    }

    return JSON.parse(text) as MedicalInsight;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};