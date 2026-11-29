/**
 * api/tryon.js
 * Serverless proxy for NVIDIA Flux image generation.
 *
 * Keeps NVIDIA_API_KEY off the client. Set it in Vercel → Project Settings →
 * Environment Variables (Production + Preview).
 *
 * Frontend POSTs { prompt, width, height, steps } here; this function forwards
 * the request to NVIDIA using the server-side key and returns the result.
 */

const NVIDIA_FLUX_ENDPOINT =
  "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux-3-image-klein";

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

  const apiKey = process.env.flux_3_image_klein;
  if (!apiKey) {
    return res.status(500).json({
      error: "NVIDIA_API_KEY not configured on the server.",
    });
  }

  let body;
  try {
    body = await getBody(req);
  } catch (e) {
    return res.status(400).json({ error: "Invalid request body." });
  }

  const { prompt, width, height, steps = 16 } = body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const response = await fetch(NVIDIA_FLUX_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        width,
        height,
        steps,
      }),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error("NVIDIA Flux API Error:", responseData);
      return res.status(response.status).json({
        error: "NVIDIA Flux API failed.",
        detail: responseData,
      });
    }

    // Mirror the shape the frontend already expects: { data: [{ b64_json }] }
    return res.status(200).json(responseData);
  } catch (error) {
    console.error("Proxy error:", error);
    return res.status(502).json({
      error: "Upstream request failed.",
      detail: String(error),
    });
  }
}
