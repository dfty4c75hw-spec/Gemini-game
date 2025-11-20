import { GoogleGenAI, Type } from "@google/genai";
import { AlchemyElement, CombinationResult } from "../types";

const apiKey = process.env.API_KEY;

// Helper to create a stable ID from a name
const createId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

export const combineElements = async (
  elem1: AlchemyElement,
  elem2: AlchemyElement
): Promise<CombinationResult> => {
  if (!apiKey) {
    return { success: false, error: "API Key is missing." };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Construct a prompt that encourages creative but logical combinations
    const prompt = `User is playing an alchemy game. Combine "${elem1.name}" (${elem1.emoji}) and "${elem2.name}" (${elem2.emoji}).
    
    Rules:
    1. Create a NEW concept that results from mixing these two.
    2. It should be a noun (e.g., "Steam", "Mud", "Storm").
    3. Keep it short (1-2 words max).
    4. Pick a relevant emoji.
    5. Write a witty or scientific 1-sentence description.
    6. If they are effectively the same (e.g., Water + Water), make "Lake" or "Sea".
    7. Be creative! Fire + Bird = Phoenix. Man + Metal = Robot.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            resultName: { type: Type.STRING, description: "The name of the new element" },
            emoji: { type: Type.STRING, description: "A single emoji representing the result" },
            description: { type: Type.STRING, description: "A short description" },
          },
          required: ["resultName", "emoji", "description"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const data = JSON.parse(resultText);

    const newElement: AlchemyElement = {
      id: createId(data.resultName),
      name: data.resultName,
      emoji: data.emoji,
      description: data.description,
      parents: [elem1.id, elem2.id],
      isNew: true
    };

    return { success: true, element: newElement };

  } catch (error: any) {
    console.error("Gemini Error:", error);
    return { success: false, error: error.message || "Failed to combine elements." };
  }
};
