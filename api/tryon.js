/**
 * api/tryon.js
 * Serverless proxy for NVIDIA Qwen-Image-Edit image generation.
 *
 * Keeps the NVIDIA API key off the client. Set it in Vercel → Project Settings →
 * Environment Variables (Production + Preview).
 *
 * Frontend POSTs { prompt, width, height, steps, image } here; this function
 * forwards the request to NVIDIA using the server-side key and returns the result.
 */

const QWEN_IMAGE_EDIT_ENDPOINT =
  process.env.QWEN_IMAGE_EDIT_ENDPOINT ||
  "https://ai.api.nvidia.com/v1/genai/qwen/qwen-image-edit";

const getBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.qwen_image_edit || process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "NVIDIA API key not configured on the server.",
    });
  }

  let body;
  try {
    body = await getBody(req);
  } catch (e) {
    return res.status(400).json({ error: "Invalid request body." });
  }

  const { prompt, image, width, height, steps = 16 } = body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const response = await fetch(QWEN_IMAGE_EDIT_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        // Qwen-Image-Edit is an image-to-image edit model: forward the input
        // image so the production proxy matches the vite dev proxy, which
        // passes the client body through unchanged.
        ...(image ? { image } : {}),
        width,
        height,
        steps,
      }),
    });

    const responseText = await response.text();
    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch {
      responseData = { raw: responseText };
    }

    if (!response.ok) {
      console.error("NVIDIA Qwen API Error:", responseData);
      return res.status(response.status).json({
        error: "NVIDIA Qwen API failed.",
        detail: responseData,
      });
    }

    return res.status(200).json(responseData);
  } catch (error) {
    console.error("Proxy error:", error);
    return res.status(502).json({
      error: "Upstream request failed.",
      detail: String(error),
    });
  }
}
