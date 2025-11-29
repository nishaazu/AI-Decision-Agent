import { GoogleGenAI, Type } from "@google/genai";
import { Material, DecisionOutput } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateDecisionReasoning = async (
  material: Material,
  decisionContext: Partial<DecisionOutput>
): Promise<string> => {
  if (!apiKey) {
    return "AI Reasoning unavailable: Missing API Key. Decision logic executed locally.";
  }

  const prompt = `
    You are a strict Halal Compliance Officer Agent.
    
    CONTEXT:
    We have analyzed a raw material against our renewal policy.
    
    INPUT MATERIAL:
    ${JSON.stringify(material, null, 2)}
    
    SYSTEM DECISION (Already Calculated):
    Path: ${decisionContext.decision_path}
    New Status: ${decisionContext.material_new_status}
    Use Policy: ${decisionContext.use_policy}
    
    TASK:
    Write a concise paragraph explaining WHY this decision path was chosen based on the input data and the system decision.
    - If Branch A (Pending Renewal): Mention that the supplier is cooperating and submission is recent. Emphasize the limited use policy.
    - If Branch B (No Renewal/Non-Compliant): Use urgent language. Mention lack of valid certificate, expired status, or abandoned renewal. Explain why immediate blocking is necessary.
    
    Output strictly plain text, max 3 sentences.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Reasoning generation failed.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate AI reasoning due to network or API error.";
  }
};
