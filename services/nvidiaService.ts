import { BaseModel, ClothingItem, ClothingType } from "../types";

// Proxied through /api/tryon so the NVIDIA key stays server-side (Vercel env var).
const TRYON_PROXY_ENDPOINT = "/api/tryon";

// Helper to strip the data:image/png;base64, prefix for the API
const stripBase64Header = (base64String: string): string => {
  return base64String.split(',')[1] || base64String;
};

// Helper to get mime type from a data:image/...;base64 string
const getMimeType = (base64String: string): string => {
  return base64String.substring(base64String.indexOf(':') + 1, base64String.indexOf(';'));
};

// Helper to guess mime type from raw image base64 bytes (no data: prefix)
// NVIDIA Flux returns JPEG base64 (/9j/...); fall back to JPEG.
const guessGeneratedImageMime = (base64String: string): string => {
  if (base64String.startsWith('iVBOR')) return 'image/png';
  return 'image/jpeg';
};

// Helper to calculate image dimensions from Base64
const getImageDimensions = (base64String: string): Promise<{ width: number, height: number }> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = () => resolve({ width: 1024, height: 1024 }); // Fallback defaults
    img.src = base64String;
  });
};

// Helper to generate specific prompting instructions based on clothing type
const getTypeSpecificInstructions = (type: ClothingType): string => {
  switch (type) {
    case ClothingType.SHIRT:
      return "For the Shirt: Map it accurately to the upper body/torso. Ensure the neckline and shoulders align perfectly with the model's pose. Maintain the fabric's original texture.";
    case ClothingType.PANTS:
      return "For the Pants: Map it to the lower body (waist to ankles). Ensure the waistband sits correctly on the hips and the fabric follows the leg position. Replace existing trousers completely.";
    case ClothingType.DRESS:
      return "For the Dress: This garment generally covers the body from the torso down to near the ankles. Replace the existing outfit entirely. Pay attention to how the fabric flows and drapes around the hips and legs, matching the model's stance.";
    case ClothingType.FULL_BODY:
      return "For the Full Body: This refers to a single-piece garment (like a jumpsuit, overall, or onesie) that covers both the torso and the legs. Replace the existing outfit entirely, allowing the fabric to naturally conform to the body's entire structure.";
    case ClothingType.COSTUME:
      return "For the Costume: This is a thematic or full-body outfit. Replace the existing garments entirely, focusing on matching the character or style intended by the costume, without adding unrelated layers. Do not add any additional layers or accessories unless they are part of the costume itself.";
    case ClothingType.SWEATER:
      return "For the Sweater: This is a thicker garment. Render it with appropriate volume and texture (knitwear physics) on the torso. It should not look painted on; show the weight of the fabric.";
    case ClothingType.JACKET:
      return "For the Jacket: This is an outer layer. Place it over the torso and shoulders. It should look like it is worn OVER other layers, with realistic open/closed draping and shadow depth.";
    case ClothingType.SHOES:
      return "For the Shoes: Replace the model's shoes. Ensure accurate perspective match with the floor/ground plane. The feet orientation must match the original pose.";
    case ClothingType.FOOTWEAR:
      return "For the Footwear: Replace the model's shoes. Ensure accurate perspective match with the floor/ground plane. The feet orientation must match the original pose.";
    case ClothingType.ACCESSORY:
      return "For the Accessory: Identify the type (e.g., hat, bag, scarf) and place it naturally on the corresponding body part. It should interact realistically with hair or clothing.";
    case ClothingType.OUTFIT_REFERENCE:
      return "For the Outfit Reference: This image contains a complete outfit. Copy the style, colors, and garments from this reference image exactly onto the base model. Preserve the base model's facial features and body shape perfectly while adopting the clothing from this reference.";
    default:
      return `For the ${type}: Place this item naturally on the person where such an item is typically worn, respecting body physics.`;
  }
};

export interface GenerateOutfitResult {
  generatedImage: string;
  prompt: string;
  inputImages: string[];
};

export const generateOutfit = async (
  baseModel: BaseModel,
  clothingItems: ClothingItem[]
): Promise<GenerateOutfitResult> => {

  if (localStorage.getItem('mock') === 'true') {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // 1. Draw base model image
      const baseImg = new Image();
      baseImg.src = baseModel.imageBase64;
      await new Promise((resolve) => {
        baseImg.onload = resolve;
        baseImg.onerror = resolve;
      });
      ctx.drawImage(baseImg, 0, 0, 600, 800);

      // 2. Draw clothing item images
      let offset = 0;
      for (const item of clothingItems) {
        const itemImg = new Image();
        itemImg.src = item.imageBase64;
        await new Promise((resolve) => {
          itemImg.onload = resolve;
          itemImg.onerror = resolve;
        });

        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 15;

        if (item.type === ClothingType.SHIRT) {
          ctx.drawImage(itemImg, 180, 220, 240, 240);
        } else if (item.type === ClothingType.PANTS) {
          ctx.drawImage(itemImg, 180, 440, 240, 280);
        } else {
          ctx.drawImage(itemImg, 180 + offset, 300, 240, 240);
          offset += 20;
        }
        ctx.restore();
      }

      // Draw "Mock AI Try-On" badge
      ctx.fillStyle = 'rgba(20, 184, 166, 0.9)'; // Teal 500
      ctx.fillRect(20, 20, 160, 40);

      ctx.fillStyle = 'white';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillText('AI Try-On Active', 40, 45);
    }

    return {
      generatedImage: canvas.toDataURL('image/png'),
      prompt: "Local Mock Prompt for " + clothingItems.map(c => c.name).join(", "),
      inputImages: [baseModel.imageBase64, ...clothingItems.map(c => c.imageBase64)]
    };
  }

  // 1. Calculate dimensions from the base model image
  const { width, height } = await getImageDimensions(baseModel.imageBase64);

  // 2. Construct the prompt for Flux
  const hasReference = clothingItems.some(item => item.type === ClothingType.OUTFIT_REFERENCE);

  const specificInstructions = clothingItems
    .filter(item => item.type !== ClothingType.OUTFIT_REFERENCE)
    .map(item => `    - **${item.name} (${item.type})**: ${getTypeSpecificInstructions(item.type)}`)
    .join("\n");

  const prompt = `
    Create a photorealistic virtual try-on image. Use the **first image** as the base for the person's identity, pose, and background. Accurately and realistically place the garments visible in the **subsequent images** onto the person.

    **Specific Garment Instructions:**
${specificInstructions || "    Apply the provided clothing naturally based on the model's structure."}

    **Key Constraints for High-Fidelity Output:**
    1.  **Identity Preservation:** Maintain the exact face, hair, skin tone, body shape, and original pose of the person in the first image.
    2.  **Clothing Realism:** The new garments must be draped realistically, following the physics of the person's body and pose. Pay close attention to layering, wrinkles, folds, and shadows to match the lighting and context of the first image.
    3.  **No Artifacts:** Ensure the composite image is seamless, with no visible seams or distortions where the new clothing meets the original image.

    ${hasReference ? "Note: One of the images is an 'Outfit Reference'. Extract the entire outfit (top, bottom, shoes) from it and apply it to the person in the first image." : ""}
  `;

  try {
    // 3. Call the try-on proxy (server-side forwards to NVIDIA with the key)
    const response = await fetch(TRYON_PROXY_ENDPOINT, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        width,
        height,
        steps: 16,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("NVIDIA Flux API Error:", errText);
      throw new Error("NVIDIA Flux API failed: " + errText);
    }

    const responseData = await response.json();

    // 4. Extract the image from the response
    let generatedImageBase64 = '';
    let imageUrl = '';

    // NVIDIA GenAI (flux-3-image-klein) returns { artifacts: [{ base64 }] }.
    // Keep the older OpenAI-style shapes ({ data: [{ b64_json }] / { url } }) as fallbacks.
    const firstImage = responseData.data?.[0];
    if (firstImage?.b64_json) {
      generatedImageBase64 = firstImage.b64_json;
    } else if (firstImage?.url) {
      imageUrl = firstImage.url;
    } else if (responseData.b64_json) {
      generatedImageBase64 = responseData.b64_json;
    } else if (responseData.url) {
      imageUrl = responseData.url;
    } else if (responseData.artifacts?.[0]?.base64) {
      generatedImageBase64 = responseData.artifacts[0].base64;
    }

    let generatedImage: string;
    if (generatedImageBase64) {
      const mime = guessGeneratedImageMime(generatedImageBase64);
      generatedImage = `data:${mime};base64,${generatedImageBase64}`;
    } else if (imageUrl) {
      generatedImage = imageUrl;
    } else {
      throw new Error("No image data found in the NVIDIA Flux response.");
    }

    return {
      generatedImage,
      prompt: prompt,
      inputImages: [baseModel.imageBase64, ...clothingItems.map(item => item.imageBase64)]
    };

  } catch (error) {
    console.error("NVIDIA Flux API Error:", error);
    throw error;
  }
};
