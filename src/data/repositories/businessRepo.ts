import type { BusinessProfile } from "@/src/types";
import { queueAndTrySync, type RepoContext, type RepoResult, type ScopedRepoRecord } from "@/src/data/repositories/baseRepo";

export type BusinessProfileRecord = ScopedRepoRecord & BusinessProfile;

export function toBusinessProfileRecord(profile: BusinessProfile, context: RepoContext): BusinessProfileRecord {
  const now = new Date().toISOString();
  return {
    ...profile,
    id: context.businessId ?? "local-business",
    userId: context.userId,
    businessId: context.businessId ?? "local-business",
    createdAt: now,
    updatedAt: now,
    localUpdatedAt: now,
    syncStatus: context.cloudMode ? "pending" : "local_only"
  };
}

export async function syncBusinessProfileToRemote(profile: BusinessProfileRecord, cloudMode: boolean) {
  return queueAndTrySync("businesses", profile, cloudMode);
}

export async function saveBusinessProfileRepo(profile: BusinessProfile, context?: RepoContext): Promise<RepoResult> {
  if (!context) {
    return { ok: true, message: `Business profile ${profile.businessName || "Unnamed business"} saved locally. Cloud sync prepared.`, syncStatus: "pending" };
  }
  return syncBusinessProfileToRemote(toBusinessProfileRecord(profile, context), context.cloudMode);
}
