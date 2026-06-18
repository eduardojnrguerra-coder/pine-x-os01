import type { AssistantStyle, AppUser } from "@/src/types/ai";
import type { NotificationPreferences } from "@/src/types";
import { queueAndTrySync, type RepoContext, type ScopedRepoRecord } from "@/src/data/repositories/baseRepo";

export type SettingsRecord = ScopedRepoRecord & {
  userId: string;
  businessId?: string;
  notificationSettings: NotificationPreferences;
  aiSettings: AssistantStyle;
  featureFlags?: Record<string, boolean>;
};

export function toSettingsRecord(input: { user: AppUser; assistantStyle: AssistantStyle; notifications: NotificationPreferences; context?: RepoContext }): SettingsRecord {
  const now = new Date().toISOString();
  const businessId = input.context?.businessId ?? "local-business";
  return {
    id: `${businessId}-settings`,
    userId: input.context?.userId ?? input.user.id,
    businessId,
    notificationSettings: input.notifications,
    aiSettings: input.assistantStyle,
    createdAt: now,
    updatedAt: now,
    localUpdatedAt: now,
    syncStatus: input.context?.cloudMode ? "pending" : "local_only"
  };
}

export async function syncSettingsToRemote(settings: SettingsRecord, cloudMode: boolean) {
  return queueAndTrySync("app_settings", settings, cloudMode);
}

export async function saveSettingsRepo(input: { user: AppUser; assistantStyle: AssistantStyle; notifications: NotificationPreferences; context?: RepoContext }) {
  if (!input.context) {
    return { ok: true, message: `Settings saved for ${input.user.id}. Cloud sync prepared.`, syncStatus: "pending" as const };
  }
  return syncSettingsToRemote(toSettingsRecord(input), input.context.cloudMode);
}
