import * as FileSystem from "expo-file-system/legacy";
import { aiConfig } from "@/src/lib/ai/aiConfig";
import { routeOllamaRequest } from "@/src/lib/ai/modelRouter";
import { BusinessAIConfig } from "@/src/types/ai";

export type VisionLogoAdvice = {
  summary: string;
  suggestedFit?: "contain" | "cover" | "padding";
  suggestedBackground?: "transparent" | "white" | "dark" | "light";
  warnings: string[];
  model: string;
  durationMs: number;
};

function stripDataPrefix(base64: string) {
  return base64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
}

function safeParseAdvice(text: string, fallback: Pick<VisionLogoAdvice, "model" | "durationMs">): VisionLogoAdvice {
  try {
    const parsed = JSON.parse(text) as Partial<VisionLogoAdvice>;
    return {
      summary: parsed.summary || "The logo was analysed. Check the preview before saving.",
      suggestedFit: parsed.suggestedFit,
      suggestedBackground: parsed.suggestedBackground,
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings.filter((warning) => typeof warning === "string") : [],
      ...fallback
    };
  } catch {
    return {
      summary: text || "The logo was analysed. Check the preview before saving.",
      warnings: [],
      ...fallback
    };
  }
}

export async function analyseLogoWithVision(input: { imageUri: string; userConfirmed: boolean; config?: BusinessAIConfig }): Promise<VisionLogoAdvice> {
  if (!input.userConfirmed) {
    throw new Error("Vision analysis needs user confirmation before an image is sent to AI.");
  }

  const config = input.config ?? aiConfig;
  const info = await FileSystem.getInfoAsync(input.imageUri);
  if (!info.exists) throw new Error("Logo image was not found.");
  if ("size" in info && typeof info.size === "number" && info.size > 8 * 1024 * 1024) {
    throw new Error("This image is too large for a quick AI check. Please use the normal preview controls or choose a smaller copy.");
  }

  const base64 = await FileSystem.readAsStringAsync(input.imageUri, { encoding: FileSystem.EncodingType.Base64 });
  const response = await routeOllamaRequest({
    category: "vision_analysis",
    prompt: [
      "Analyse this business logo for Pine X Pocket OS.",
      "Return JSON only with summary, suggestedFit, suggestedBackground and warnings.",
      "Allowed suggestedFit values: contain, cover, padding.",
      "Allowed suggestedBackground values: transparent, white, dark, light.",
      "Focus only on visual advice: whitespace, cropping risk, contrast, and whether the logo may look blurry.",
      "Do not alter the logo. Do not mention private documents."
    ].join("\n"),
    images: [stripDataPrefix(base64)],
    responseFormat: "json",
    allowSmartFallback: false,
    timeoutMs: 20000
  }, config);

  return safeParseAdvice(response.content, { model: response.model, durationMs: response.durationMs });
}
