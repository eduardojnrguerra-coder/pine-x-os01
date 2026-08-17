import { queueSync } from "@/src/lib/sync/syncQueue";
import { upsertScopedRecord, SupabaseTable } from "@/src/lib/supabase/sync";

export type RepoResult = {
  ok: boolean;
  message: string;
  syncStatus: "local_only" | "pending" | "syncing" | "synced" | "failed";
};

export async function queueAndTrySync<T extends { id?: string; userId?: string; businessId?: string }>(table: SupabaseTable, record: T, cloudMode: boolean): Promise<RepoResult> {
  if (!record.id || !record.userId) {
    return { ok: false, message: "Record is missing id or userId.", syncStatus: "failed" };
  }
  if (!cloudMode) {
    return { ok: true, message: "Saved locally in demo mode.", syncStatus: "local_only" };
  }
  await queueSync({ table, recordId: record.id, operation: "upsert", userId: record.userId, businessId: record.businessId });
  const result = await upsertScopedRecord(table, record);
  return result.ok
    ? { ok: true, message: "Saved locally and synced.", syncStatus: "synced" }
    : { ok: true, message: "Saved locally and queued for sync.", syncStatus: "pending" };
}

