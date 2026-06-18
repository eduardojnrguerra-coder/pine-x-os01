import * as ImageManipulator from "expo-image-manipulator";
import type { BusinessLogo, LogoVariantName } from "@/src/types/businessLogo";
import { copyLogoFileToStorage } from "@/src/lib/images/logoStorage";

const PROCESSING_VERSION = "local-logo-v1";

type VariantSpec = {
  name: LogoVariantName;
  maxWidth: number;
  maxHeight: number;
};

export const logoVariantSpecs: VariantSpec[] = [
  { name: "square", maxWidth: 512, maxHeight: 512 },
  { name: "thumbnail", maxWidth: 128, maxHeight: 128 },
  { name: "header", maxWidth: 512, maxHeight: 160 },
  { name: "document", maxWidth: 1024, maxHeight: 320 },
  { name: "share", maxWidth: 512, maxHeight: 512 }
];

function containSize(width: number, height: number, maxWidth: number, maxHeight: number) {
  const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio))
  };
}

export async function generateLogoVariants(logo: BusinessLogo) {
  const width = logo.originalWidth || 1024;
  const height = logo.originalHeight || 1024;
  const result: Partial<Record<LogoVariantName, string>> = {};
  const format = logo.hasTransparency ? ImageManipulator.SaveFormat.PNG : ImageManipulator.SaveFormat.PNG;

  for (const spec of logoVariantSpecs) {
    const size = containSize(width, height, spec.maxWidth, spec.maxHeight);
    const manipulated = await ImageManipulator.manipulateAsync(
      logo.originalUri,
      [{ resize: size }],
      { compress: 0.95, format }
    );
    result[spec.name] = await copyLogoFileToStorage({ sourceUri: manipulated.uri, logoId: logo.id, variant: spec.name, extension: "png" });
  }

  return {
    squareUri: result.square,
    thumbnailUri: result.thumbnail,
    headerUri: result.header,
    documentUri: result.document,
    shareUri: result.share,
    processingVersion: PROCESSING_VERSION
  };
}

export function logoVariantUri(logo: BusinessLogo | undefined, variant: "thumbnail" | "square" | "header" | "document") {
  if (!logo) return undefined;
  if (variant === "thumbnail") return logo.thumbnailUri || logo.squareUri || logo.headerUri || logo.originalUri;
  if (variant === "square") return logo.squareUri || logo.thumbnailUri || logo.originalUri;
  if (variant === "header") return logo.headerUri || logo.squareUri || logo.originalUri;
  return logo.documentUri || logo.headerUri || logo.originalUri;
}
