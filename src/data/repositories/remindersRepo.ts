export type ReminderRecord = {
  id: string;
  userId: string;
  businessId?: string;
  title: string;
  dueAt?: string;
  status: "pending" | "done" | "cancelled";
  createdAt: string;
  updatedAt: string;
};

export async function saveReminderRepo() {
  return { ok: true, message: "Reminder repository prepared. Supabase table will connect later.", syncStatus: "pending" as const };
}

