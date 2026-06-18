import {
  createLocalRecord,
  getLocalRecordById,
  listLocalRecords,
  markPendingSync,
  queueAndTrySync,
  removeLocalRecord,
  syncRecordToRemote,
  updateLocalRecord,
  type RepoContext,
  type ScopedRepoRecord
} from "@/src/data/repositories/baseRepo";

export type ReminderRecord = ScopedRepoRecord & {
  userId: string;
  businessId?: string;
  title: string;
  dueAt?: string;
  status: "pending" | "done" | "cancelled";
};

export function listRemindersRepo(reminders: ReminderRecord[] | undefined) {
  return listLocalRecords(reminders);
}

export function getReminderByIdRepo(reminders: ReminderRecord[] | undefined, id: string) {
  return getLocalRecordById(reminders, id);
}

export function createReminderRepo(reminders: ReminderRecord[] | undefined, reminder: ReminderRecord, context: RepoContext) {
  return createLocalRecord(reminders, reminder, context);
}

export function updateReminderRepo(reminders: ReminderRecord[] | undefined, id: string, patch: Partial<ReminderRecord>, context: RepoContext) {
  return updateLocalRecord(reminders, id, patch, context);
}

export function removeReminderRepo(reminders: ReminderRecord[] | undefined, id: string) {
  return removeLocalRecord(reminders, id);
}

export function markReminderPendingSync(reminder: ReminderRecord, context: RepoContext) {
  return markPendingSync(reminder, context);
}

export async function syncReminderToRemote(reminder: ReminderRecord, cloudMode: boolean) {
  return syncRecordToRemote("reminders", reminder, cloudMode);
}

export async function saveReminderRepo(reminder?: ReminderRecord, cloudMode = false) {
  if (!reminder) return { ok: true, message: "Reminder repository prepared. Supabase table will connect when reminders are saved.", syncStatus: "pending" as const };
  return queueAndTrySync("reminders", reminder, cloudMode);
}
