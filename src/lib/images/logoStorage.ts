import * as FileSystem from "expo-file-system/legacy";
import type { BusinessLogo, LogoVariantName } from "@/src/types/businessLogo";

const LOGO_ROOT = `${FileSystem.documentDirectory ?? ""}business-logos`;

export function stableLogoFileName(input: { id: string; variant: LogoVariantName | "original"; extension?: string }) {
  const extension = input.extension || "png";
  return `${input.variant}.${extension.replace(/^\./, "")}`;
}

export async function ensureLogoDirectory(logoId: string) {
  const rootInfo = await FileSystem.getInfoAsync(LOGO_ROOT);
  if (!rootInfo.exists) await FileSystem.makeDirectoryAsync(LOGO_ROOT, { intermediates: true });
  const dir = `${LOGO_ROOT}/${logoId}`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  return dir;
}

export async function copyLogoFileToStorage(input: { sourceUri: string; logoId: string; variant: LogoVariantName | "original"; extension?: string }) {
  const dir = await ensureLogoDirectory(input.logoId);
  const target = `${dir}/${stableLogoFileName({ id: input.logoId, variant: input.variant, extension: input.extension })}`;
  await FileSystem.copyAsync({ from: input.sourceUri, to: target });
  return target;
}

export async function logoFileInfo(uri: string) {
  return FileSystem.getInfoAsync(uri);
}

export async function deleteBusinessLogoFiles(logo?: BusinessLogo) {
  if (!logo?.id) return;
  const dir = `${LOGO_ROOT}/${logo.id}`;
  const info = await FileSystem.getInfoAsync(dir);
  if (info.exists) await FileSystem.deleteAsync(dir, { idempotent: true });
}

export function futureCloudLogoPaths(input: { businessId?: string; fileName?: string }) {
  const businessId = input.businessId || "business";
  const fileName = input.fileName || "logo";
  return {
    original: `business-logos/${businessId}/original/${fileName}`,
    square: `business-logos/${businessId}/processed/square.webp`,
    thumbnail: `business-logos/${businessId}/processed/thumbnail.webp`,
    header: `business-logos/${businessId}/processed/header.webp`,
    document: `business-logos/${businessId}/processed/document.webp`
  };
}
