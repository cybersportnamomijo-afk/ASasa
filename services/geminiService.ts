import { GoogleGenAI, Type } from "@google/genai";
import { Fighter } from "../types";
import { THEME_COLORS, MAX_HP_BASE } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-3-flash-preview";

export const generateFighter = async (side: 'left' | 'right'): Promise<Fighter> => {
  const prompt = `Create a unique, cool anime-style stickman fighter profile. 
  It should have a Japanese-style name or cool fantasy name, a fighting style (like "Flame Arts"), a special move name, and a short intense backstory.
  Assign stats between 40 and 99. The description should be 1 sentence.`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            epithet: { type: Type.STRING, description: "A cool title like 'The Red Flash'" },
            style: { type: Type.STRING },
            specialMove: { type: Type.STRING },
            description: { type: Type.STRING },
            stats: {
              type: Type.OBJECT,
              properties: {
                strength: { type: Type.INTEGER },
                speed: { type: Type.INTEGER },
                defense: { type: Type.INTEGER },
                ki: { type: Type.INTEGER },
              }
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    const color = THEME_COLORS[Math.floor(Math.random() * THEME_COLORS.length)];

    return {
      id: crypto.randomUUID(),
      name: data.name || "Unknown Warrior",
      epithet: data.epithet || "The Wanderer",
      style: data.style || "Street Brawling",
      specialMove: data.specialMove || "Serious Punch",
      description: data.description || "A mysterious fighter.",
      color: side === 'left' ? '#06b6d4' : '#ef4444', // Default to Cyan vs Red if fails, but let's mix it up
      stats: {
        strength: data.stats?.strength || 50,
        speed: data.stats?.speed || 50,
        defense: data.stats?.defense || 50,
        ki: data.stats?.ki || 50,
      },
      currentHp: MAX_HP_BASE,
      maxHp: MAX_HP_BASE,
    };
  } catch (error) {
    console.error("Gemini generation failed", error);
    // Fallback fighter
    return {
      id: crypto.randomUUID(),
      name: side === 'left' ? "Cyber Ninja" : "Inferno Monk",
      epithet: "The Placeholder",
      style: "Glitch Arts",
      specialMove: "404 Strike",
      description: "A warrior born from a connection error.",
      color: side === 'left' ? '#06b6d4' : '#ef4444',
      stats: { strength: 60, speed: 80, defense: 40, ki: 50 },
      currentHp: MAX_HP_BASE,
      maxHp: MAX_HP_BASE,
    };
  }
};

export const generateBattleCommentary = async (winner: Fighter, loser: Fighter): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: `Write a short, hype, anime-style summary (2 sentences max) of how ${winner.name} (${winner.epithet}) defeated ${loser.name}. Mention the finishing move: ${winner.specialMove}. Be dramatic!`
        });
        return response.text || `${winner.name} stands victorious!`;
    } catch (e) {
        return `${winner.name} proved too strong for ${loser.name}!`;
    }
}
