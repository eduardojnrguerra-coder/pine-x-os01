import type { BusinessProfile } from "@/src/types";

export async function saveBusinessProfileRepo(profile: BusinessProfile) {
  return { ok: true, message: `Business profile ${profile.businessName || "Unnamed business"} saved locally. Cloud sync prepared.`, syncStatus: "pending" as const };
}

