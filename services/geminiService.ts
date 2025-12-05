import { GoogleGenAI } from "@google/genai";
import { BaseModel, ClothingItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to strip the data:image/png;base64, prefix for the API
const stripBase64Header = (base64String: string): string => {
  return base64String.split(',')[1] || base64String;
};

// Helper to get mime type
const getMimeType = (base64String: string): string => {
  return base64String.substring(base64String.indexOf(':') + 1, base64String.indexOf(';'));
};

export const generateOutfit = async (
  baseModel: BaseModel,
  clothingItems: ClothingItem[]
): Promise<string> => {
  
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set the API_KEY environment variable.");
  }

  // 1. Construct the prompt
  // Dynamically constructs a detailed text prompt based on selected items
  const clothingDescriptions = clothingItems
    .map(item => `A ${item.type} (${item.name})`)
    .join(", ");

  const prompt = `
    Generate a photorealistic image of the person provided in the base image wearing the following clothing items: ${clothingDescriptions}.
    
    Instructions:
    1. Replace the person's current outfit with the provided clothing items.
    2. Maintain the person's pose, body shape, and facial features exactly as they appear in the base image.
    3. Ensure the lighting and shadows on the clothes match the environment of the base image.
    4. The fit should look natural.
  `;

  // 2. Build the parts array for the multimodal request
  const parts: any[] = [];

  // Add Text Prompt
  parts.push({ text: prompt });

  // Add Base Model Image
  parts.push({
    inlineData: {
      mimeType: getMimeType(baseModel.imageBase64),
      data: stripBase64Header(baseModel.imageBase64)
    }
  });

  // Add Clothing Images
  clothingItems.forEach(item => {
    parts.push({ text: `Clothing item: ${item.type} - ${item.name}` }); // Context for the image following it
    parts.push({
      inlineData: {
        mimeType: getMimeType(item.imageBase64),
        data: stripBase64Header(item.imageBase64)
      }
    });
  });

  try {
    // 3. Call the API using gemini-2.5-flash-image (Nano Banana equivalent)
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: parts },
      config: {
        // Optional: Add negative prompt or other config if needed for stability
      }
    });

    // 4. Extract the image from the response
    let generatedImageBase64 = '';
    
    // Iterate through parts to find the image (as per guidelines)
    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          generatedImageBase64 = part.inlineData.data;
          // Construct full data URL
          return `data:image/png;base64,${generatedImageBase64}`;
        }
      }
    }

    throw new Error("No image data found in the response.");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
