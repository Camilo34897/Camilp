import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

const getAI = () => {
  if (!ai) {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
}

export async function generateClue(lat: number, lon: number): Promise<string> {
  try {
    const aiInstance = getAI();
    
    const prompt = `Eres un oráculo enigmático. Para las coordenadas dadas, proporciona una única frase profundamente metafórica y filosófica en español. La frase debe ser un acertijo, no una descripción. Debe ser extremadamente difícil de descifrar. EVITA cualquier referencia geográfica, cultural, climática o histórica, ya sea directa o indirecta. Céntrate en conceptos abstractos, sentimientos o detalles no evidentes. El objetivo es confundir y desafiar al jugador. Coordenadas: ${lat}, ${lon}`;
    
    const response = await aiInstance.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = response.text.trim();
    if (!text) {
        throw new Error("Received an empty response from Gemini API.");
    }
    // Remove potential markdown like quotes
    return text.replace(/^"|"$/g, '');
  } catch (error) {
    console.error("Error generating clue with Gemini:", error);
    throw new Error("Failed to generate a clue from the AI model.");
  }
}