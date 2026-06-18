export type BusinessLogoProcessingStatus = "selected" | "validating" | "processing" | "ready" | "failed" | "needs_review";
export type BusinessLogoFit = "contain" | "cover" | "padding";
export type BusinessLogoBackground = "transparent" | "white" | "dark" | "light";
export type BusinessLogoBackgroundType = "transparent" | "light" | "dark" | "mixed" | "unknown";

export type BusinessLogo = {
  id: string;
  userId?: string;
  businessId?: string;
  originalUri: string;
  originalFileName?: string;
  originalMimeType?: string;
  originalWidth?: number;
  originalHeight?: number;
  originalFileSize?: number;
  squareUri?: string;
  thumbnailUri?: string;
  headerUri?: string;
  documentUri?: string;
  shareUri?: string;
  aspectRatio?: number;
  hasTransparency?: boolean;
  backgroundType?: BusinessLogoBackgroundType;
  dominantColour?: string;
  preferredFit: BusinessLogoFit;
  preferredBackground: BusinessLogoBackground;
  padding: number;
  qualityWarning?: string;
  contrastWarning?: string;
  processingStatus: BusinessLogoProcessingStatus;
  processingError?: string;
  processingVersion: string;
  uploadedAt: string;
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type LogoVariantName = "square" | "thumbnail" | "header" | "document" | "share";

export type LogoAnalysis = {
  isLikelyLogo?: boolean;
  confidence?: number;
  containsText?: boolean;
  possibleTextCutoff?: boolean;
  excessiveWhitespace?: boolean;
  likelyTransparentBackground?: boolean;
  recommendedFit?: BusinessLogoFit;
  recommendedBackground?: BusinessLogoBackground;
  qualityWarning?: string;
  userMessage?: string;
};

export type LogoAnalysisProvider = {
  analyseLogo(input: { logo: BusinessLogo; userConsented: boolean }): Promise<LogoAnalysis>;
};

export type BusinessLogoValidationResult = {
  ok: boolean;
  warning?: string;
  error?: string;
};
