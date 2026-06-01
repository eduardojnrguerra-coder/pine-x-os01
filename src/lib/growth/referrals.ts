import type { ReferralInfo } from "@/src/types/growth";

export function normalizeReferralCode(value: string) {
  return value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
}

export function createReferralInfo(input: Partial<ReferralInfo>): ReferralInfo {
  return {
    ...input,
    referralCode: input.referralCode ? normalizeReferralCode(input.referralCode) : undefined,
    createdAt: input.createdAt ?? new Date().toISOString()
  };
}
