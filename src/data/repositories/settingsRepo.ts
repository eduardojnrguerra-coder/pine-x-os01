import type { AssistantStyle, AppUser } from "@/src/types/ai";
import type { NotificationPreferences } from "@/src/types";

export async function saveSettingsRepo(input: { user: AppUser; assistantStyle: AssistantStyle; notifications: NotificationPreferences }) {
  return { ok: true, message: `Settings saved for ${input.user.id}. Cloud sync prepared.`, syncStatus: "pending" as const };
}

