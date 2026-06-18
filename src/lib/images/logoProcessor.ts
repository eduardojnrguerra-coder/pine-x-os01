import { Alert } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import type { BusinessLogo, LogoAnalysis, LogoAnalysisProvider } from "@/src/types/businessLogo";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { copyLogoFileToStorage, deleteBusinessLogoFiles, logoFileInfo } from "@/src/lib/images/logoStorage";
import { validateBusinessLogo } from "@/src/lib/images/logoValidation";
import { generateLogoVariants } from "@/src/lib/images/logoVariants";

type LogoSource = "library" | "files" | "camera";
type RawLogoAsset = {
  uri: string;
  fileName?: string;
  mimeType?: string;
  width?: number;
  height?: number;
  fileSize?: number;
};

type LogoContext = {
  userId?: string;
  businessId?: string;
};

export const nullLogoAnalysisProvider: LogoAnalysisProvider = {
  async analyseLogo() {
    return {
      confidence: 0,
      userMessage: "Image analysis is optional. Normal logo resizing works without AI."
    } satisfies LogoAnalysis;
  }
};

export async function requestBackendLogoProcessing(_logo: BusinessLogo) {
  return {
    ok: false,
    message: "Backend logo processing is prepared for POST /business-logo/process, but local processing is being used for now."
  };
}

async function pickFromLibrary(): Promise<RawLogoAsset | undefined> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert("Photos not allowed", "You can still add your logo later from Settings.");
    return undefined;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: false,
    quality: 1,
    exif: true
  });
  if (result.canceled || !result.assets.length) return undefined;
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    fileName: asset.fileName ?? asset.uri.split("/").pop(),
    mimeType: asset.mimeType,
    width: asset.width,
    height: asset.height,
    fileSize: asset.fileSize
  };
}

async function pickFromCamera(): Promise<RawLogoAsset | undefined> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert("Camera not allowed", "You can still choose a logo from your photo library or files.");
    return undefined;
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: false,
    quality: 1,
    exif: true
  });
  if (result.canceled || !result.assets.length) return undefined;
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    fileName: asset.fileName ?? asset.uri.split("/").pop(),
    mimeType: asset.mimeType,
    width: asset.width,
    height: asset.height,
    fileSize: asset.fileSize
  };
}

async function pickFromFiles(): Promise<RawLogoAsset | undefined> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "image/svg+xml", "image/*"],
    copyToCacheDirectory: true,
    multiple: false
  });
  if (result.canceled || !result.assets.length) return undefined;
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    fileName: asset.name,
    mimeType: asset.mimeType,
    fileSize: asset.size
  };
}

export async function selectBusinessLogo(source: LogoSource) {
  await trackSafeEvent("business_logo_upload_started", { screen: "business_logo", source }).catch(() => undefined);
  const asset = source === "library" ? await pickFromLibrary() : source === "camera" ? await pickFromCamera() : await pickFromFiles();
  if (asset) await trackSafeEvent("business_logo_selected", { screen: "business_logo", source }).catch(() => undefined);
  return asset;
}

export async function inspectBusinessLogo(asset: RawLogoAsset, context: LogoContext): Promise<BusinessLogo> {
  const now = new Date().toISOString();
  const id = `logo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const info = asset.fileSize ? undefined : await logoFileInfo(asset.uri).catch(() => undefined);
  return {
    id,
    userId: context.userId,
    businessId: context.businessId,
    originalUri: asset.uri,
    originalFileName: asset.fileName,
    originalMimeType: asset.mimeType,
    originalWidth: asset.width,
    originalHeight: asset.height,
    originalFileSize: asset.fileSize ?? (info?.exists && "size" in info ? info.size : undefined),
    aspectRatio: asset.width && asset.height ? asset.width / asset.height : undefined,
    hasTransparency: asset.mimeType?.toLowerCase().includes("png") || asset.mimeType?.toLowerCase().includes("webp"),
    backgroundType: asset.mimeType?.toLowerCase().includes("png") ? "transparent" : "unknown",
    dominantColour: undefined,
    preferredFit: "contain",
    preferredBackground: "transparent",
    padding: 16,
    processingStatus: "selected",
    processingVersion: "local-logo-v1",
    uploadedAt: now,
    createdAt: now,
    updatedAt: now
  };
}

export async function processBusinessLogo(asset: RawLogoAsset, context: LogoContext): Promise<BusinessLogo> {
  let logo = await inspectBusinessLogo(asset, context);
  logo = { ...logo, processingStatus: "validating", updatedAt: new Date().toISOString() };
  const validation = validateBusinessLogo(logo);
  if (!validation.ok) {
    await trackSafeEvent("business_logo_validation_failed", { screen: "business_logo", status: "failed" }).catch(() => undefined);
    return { ...logo, processingStatus: "failed", processingError: validation.error, updatedAt: new Date().toISOString() };
  }

  await trackSafeEvent("business_logo_processing_started", { screen: "business_logo" }).catch(() => undefined);
  try {
    const originalUri = await copyLogoFileToStorage({ sourceUri: logo.originalUri, logoId: logo.id, variant: "original", extension: "original" });
    const variants = await generateLogoVariants({ ...logo, originalUri });
    const now = new Date().toISOString();
    const readyLogo: BusinessLogo = {
      ...logo,
      ...variants,
      originalUri,
      qualityWarning: validation.warning,
      contrastWarning: logo.hasTransparency ? "If this logo is very light, check the light background preview before saving." : undefined,
      processingStatus: validation.warning ? "needs_review" : "ready",
      processedAt: now,
      updatedAt: now
    };
    await trackSafeEvent("business_logo_processing_completed", { screen: "business_logo", status: readyLogo.processingStatus }).catch(() => undefined);
    return readyLogo;
  } catch (error) {
    await trackSafeEvent("business_logo_processing_failed", { screen: "business_logo", status: "failed" }).catch(() => undefined);
    return {
      ...logo,
      processingStatus: "failed",
      processingError: "We could not finish preparing your logo. Your original image was not changed.",
      updatedAt: new Date().toISOString()
    };
  }
}

export function saveBusinessLogo(logo: BusinessLogo) {
  return {
    ...logo,
    processingStatus: "ready" as const,
    updatedAt: new Date().toISOString()
  };
}

export async function deleteBusinessLogo(logo?: BusinessLogo) {
  await deleteBusinessLogoFiles(logo);
}

export async function regenerateBusinessLogoVariants(logo: BusinessLogo) {
  const variants = await generateLogoVariants(logo);
  return {
    ...logo,
    ...variants,
    processingStatus: "ready" as const,
    processedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}
