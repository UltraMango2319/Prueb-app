import { BaseModel, ClothingItem, ClothingType } from "../types";

// Proxied through /api/tryon so the NVIDIA key stays server-side (Vercel env var).
// Optional VITE_API_BASE_URL allows native Capacitor builds to target a deployed backend.
const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const API_BASE_URL = (viteEnv?.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const TRYON_PROXY_ENDPOINT = `${API_BASE_URL}/api/tryon`;

const FLUX_MIN_DIM = 512;
const FLUX_MAX_DIM = 1568;
const FLUX_DIM_STEP = 16;
const FLUX_MAX_PROMPT_CHARS = 2000;

// Helper to guess mime type from raw image base64 bytes (no data: prefix)
// NVIDIA GenAI returns JPEG base64 (/9j/...); fall back to JPEG.
const guessGeneratedImageMime = (base64String: string): string => {
  if (base64String.startsWith('iVBOR')) return 'image/png';
  return 'image/jpeg';
};

// Helper to calculate image dimensions from Base64
const getImageDimensions = (base64String: string): Promise<{ width: number, height: number }> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width || 1024, height: img.height || 1024 });
    img.onerror = () => resolve({ width: 1024, height: 1024 }); // Fallback defaults
    img.src = base64String;
  });
};

/**
 * Normalizes arbitrary image dimensions to a common genai range:
 * multiples of 16 between 512 and 1568, preserving aspect ratio as closely as possible.
 */
export const normalizeFluxDimensions = (
  rawWidth: number,
  rawHeight: number
): { width: number; height: number } => {
  if (!Number.isFinite(rawWidth) || !Number.isFinite(rawHeight) || rawWidth <= 0 || rawHeight <= 0) {
    return { width: 1024, height: 1024 };
  }

  let w = rawWidth;
  let h = rawHeight;

  const minSide = Math.min(w, h);
  if (minSide < FLUX_MIN_DIM) {
    const scale = FLUX_MIN_DIM / minSide;
    w *= scale;
    h *= scale;
  }

  const maxSide = Math.max(w, h);
  if (maxSide > FLUX_MAX_DIM) {
    const scale = FLUX_MAX_DIM / maxSide;
    w *= scale;
    h *= scale;
  }

  const snap = (val: number) =>
    Math.min(FLUX_MAX_DIM, Math.max(FLUX_MIN_DIM, Math.round(val / FLUX_DIM_STEP) * FLUX_DIM_STEP));

  return { width: snap(w), height: snap(h) };
};

const TYPE_STYLE_HINTS: Record<ClothingType, string> = {
  [ClothingType.SHIRT]: "well-fitted upper-body shirt with natural collar, shoulder alignment, and fabric texture",
  [ClothingType.PANTS]: "tailored trousers draped cleanly from waist to ankles",
  [ClothingType.DRESS]: "full-length or knee-length dress with natural fabric flow and drape",
  [ClothingType.FULL_BODY]: "single-piece full-body garment with cohesive fit from torso to legs",
  [ClothingType.COSTUME]: "complete themed outfit with cohesive styling and details",
  [ClothingType.SWEATER]: "knitwear sweater with realistic volume and woven texture",
  [ClothingType.JACKET]: "outer-layer jacket worn cleanly over the torso and shoulders with realistic lapel and shadow depth",
  [ClothingType.SHOES]: "footwear styled naturally on the feet with accurate perspective on the floor",
  [ClothingType.FOOTWEAR]: "footwear styled naturally on the feet with accurate perspective on the floor",
  [ClothingType.ACCESSORY]: "fashion accessory worn naturally to complement the outfit",
  [ClothingType.OUTFIT_REFERENCE]: "complete coordinated outfit ensemble styled cohesively",
  [ClothingType.OTHER]: "fashion garment styled naturally as part of the outfit",
};

/**
 * Builds a concise, filter-safe fashion lookbook prompt within the genai 2000-char limit.
 */
export const buildFluxPrompt = (clothingItems: ClothingItem[]): string => {
  const garmentDescriptions = clothingItems
    .map((item) => {
      const hint = TYPE_STYLE_HINTS[item.type] || TYPE_STYLE_HINTS[ClothingType.OTHER];
      return `${item.name} (${item.type}: ${hint})`;
    })
    .join("; ");

  const fullPrompt =
    `Full-body editorial fashion studio photograph of a model wearing ${garmentDescriptions}. ` +
    `Clean studio lighting, natural standing pose, realistic fabric texture, folds, layering, and shadows, crisp photorealistic lookbook portrait.`;

  if (fullPrompt.length <= FLUX_MAX_PROMPT_CHARS) {
    return fullPrompt;
  }

  // Fallback compact prompt when item names are unusually long
  const compactItems = clothingItems.map((item) => `${item.name} (${item.type})`).join(", ");
  const compactPrompt = `Full-body editorial fashion studio photograph of a model wearing ${compactItems}. Clean studio lighting, realistic fabric texture and natural draping, photorealistic lookbook portrait.`;
  return compactPrompt.slice(0, FLUX_MAX_PROMPT_CHARS);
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

  console.log(
    "[tryon] generateOutfit | mock=",
    localStorage.getItem('mock') === 'true',
    "| endpoint=",
    TRYON_PROXY_ENDPOINT,
    "| apiBase=",
    API_BASE_URL || "(none, relative URL)"
  );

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

  // 1. Calculate dimensions from the base model image and normalize to genai bounds
  const rawDims = await getImageDimensions(baseModel.imageBase64);
  const { width, height } = normalizeFluxDimensions(rawDims.width, rawDims.height);

  // 2. Construct a concise, filter-safe prompt within the genai 2000-char limit
  const prompt = buildFluxPrompt(clothingItems);

  try {
    // 3. Call the try-on proxy (server-side forwards to NVIDIA with the key)
    console.log(
      "[tryon] POST",
      TRYON_PROXY_ENDPOINT,
      "| width=",
      width,
      "height=",
      height,
      "steps=16",
      "promptChars=",
      prompt.length,
      "image=",
      baseModel.imageBase64 ? `${baseModel.imageBase64.length} chars` : "none"
    );
    const response = await fetch(TRYON_PROXY_ENDPOINT, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        image: baseModel.imageBase64,
        width,
        height,
        steps: 16,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(
        "[tryon] HTTP",
        response.status,
        response.statusText,
        "| URL:",
        response.url,
        "| body:",
        errText.slice(0, 1000)
      );
      throw new Error(`NVIDIA Qwen API failed (${response.status}): ${errText}`);
    }

    const responseData = await response.json();
    console.log("[tryon] response keys:", responseData ? Object.keys(responseData) : null);

    // 4. Extract the image from the response
    let generatedImageBase64 = '';
    let imageUrl = '';
    let imageSource = 'none';

    // NVIDIA GenAI (qwen-image-edit) returns { artifacts: [{ base64, finishReason }] }.
    // Keep the older OpenAI-style shapes ({ data: [{ b64_json }] / { url } }) as fallbacks.
    const firstArtifact = responseData.artifacts?.[0];
    const firstImage = responseData.data?.[0];
    if (firstImage?.b64_json) {
      generatedImageBase64 = firstImage.b64_json;
      imageSource = 'data[0].b64_json';
    } else if (firstImage?.url) {
      imageUrl = firstImage.url;
      imageSource = 'data[0].url';
    } else if (responseData.b64_json) {
      generatedImageBase64 = responseData.b64_json;
      imageSource = 'b64_json';
    } else if (responseData.url) {
      imageUrl = responseData.url;
      imageSource = 'url';
    } else if (firstArtifact?.base64) {
      generatedImageBase64 = firstArtifact.base64;
      imageSource = 'artifacts[0].base64';
    }
    console.log("[tryon] image source:", imageSource, "| imageUrl=", imageUrl ? "yes" : "no");

    let generatedImage: string;
    if (generatedImageBase64) {
      const mime = guessGeneratedImageMime(generatedImageBase64);
      generatedImage = `data:${mime};base64,${generatedImageBase64}`;
    } else if (imageUrl) {
      generatedImage = imageUrl;
    } else if (firstArtifact?.finishReason && firstArtifact.finishReason !== 'SUCCESS') {
      throw new Error(
        `NVIDIA Qwen did not generate an image (${firstArtifact.finishReason}). Try adjusting item names.`
      );
    } else {
      console.error(
        "[tryon] No image data found. Response preview:",
        JSON.stringify(responseData).slice(0, 1000)
      );
      throw new Error("No image data found in the NVIDIA Qwen response.");
    }

    return {
      generatedImage,
      prompt: prompt,
      inputImages: [baseModel.imageBase64, ...clothingItems.map(item => item.imageBase64)]
    };

  } catch (error) {
    console.error("NVIDIA Qwen API Error:", error);
    throw error;
  }
};
