import type { BusinessLogo, BusinessLogoValidationResult } from "@/src/types/businessLogo";

export const SUPPORTED_LOCAL_LOGO_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
export const BACKEND_PROCESSING_CANDIDATE_EXTENSIONS = ["heic", "heif", "avif", "bmp", "tiff", "tif", "svg"];
export const UNSUPPORTED_LOGO_EXTENSIONS = ["ai", "eps", "psd", "pdf"];
export const MAX_LOGO_FILE_SIZE = 15 * 1024 * 1024;
export const PREFERRED_MIN_LONG_EDGE = 512;
export const ABSOLUTE_MIN_LONG_EDGE = 128;

export function extensionFromName(value?: string) {
  const clean = value?.split("?")[0].split("#")[0] ?? "";
  const match = clean.match(/\.([a-z0-9]+)$/i);
  return match?.[1]?.toLowerCase() ?? "";
}

export function mimeLooksSupported(mime?: string) {
  return Boolean(mime && ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(mime.toLowerCase()));
}

export function validateBusinessLogo(logo: BusinessLogo): BusinessLogoValidationResult {
  if (!logo.originalUri) {
    return { ok: false, error: "We could not open this image. Please choose another file." };
  }

  const extension = extensionFromName(logo.originalFileName || logo.originalUri);
  const locallySupported = SUPPORTED_LOCAL_LOGO_EXTENSIONS.includes(extension) || mimeLooksSupported(logo.originalMimeType);
  const backendCandidate = BACKEND_PROCESSING_CANDIDATE_EXTENSIONS.includes(extension);
  const unsupported = UNSUPPORTED_LOGO_EXTENSIONS.includes(extension);

  if (unsupported) {
    return { ok: false, error: "We could not prepare this file automatically. Please upload a PNG, JPG or WebP version." };
  }

  if (!locallySupported && backendCandidate) {
    return { ok: false, error: "We could not prepare this file on this phone yet. Please upload a PNG, JPG or WebP version." };
  }

  if (!locallySupported) {
    return { ok: false, error: "We could not prepare this file. Please choose a PNG, JPG or WebP image." };
  }

  if (logo.originalFileSize && logo.originalFileSize > MAX_LOGO_FILE_SIZE) {
    return { ok: false, error: "This image is too large. Please choose one smaller than 15 MB." };
  }

  const longEdge = Math.max(logo.originalWidth ?? 0, logo.originalHeight ?? 0);
  if (longEdge && longEdge < ABSOLUTE_MIN_LONG_EDGE) {
    return { ok: false, error: "This logo is too small to use clearly. Please upload a larger PNG, JPG or WebP image." };
  }

  if (longEdge && longEdge < PREFERRED_MIN_LONG_EDGE) {
    return { ok: true, warning: "This logo may look blurry on invoices and larger screens. A higher-quality version is recommended." };
  }

  return { ok: true };
}
