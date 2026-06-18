import { queueSync } from "@/src/lib/sync/syncQueue";
import { upsertScopedRecord, SupabaseTable } from "@/src/lib/supabase/sync";
import type { RecordSyncStatus } from "@/src/types/sync";

export type RepoResult = {
  ok: boolean;
  message: string;
  syncStatus: RecordSyncStatus;
};

export type ScopedRepoRecord = {
  id: string;
  userId?: string;
  businessId?: string;
  createdAt?: string;
  updatedAt?: string;
  syncStatus?: RecordSyncStatus;
  lastSyncedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export type RepoContext = {
  userId?: string;
  businessId?: string;
  cloudMode: boolean;
};

export function listLocalRecords<T>(records: T[] | undefined) {
  return records ?? [];
}

export function getLocalRecordById<T extends { id: string }>(records: T[] | undefined, id: string) {
  return (records ?? []).find((record) => record.id === id);
}

export function createLocalRecord<T extends ScopedRepoRecord>(records: T[] | undefined, record: T, context: RepoContext) {
  const now = new Date().toISOString();
  const nextRecord: T = {
    ...record,
    userId: record.userId ?? context.userId,
    businessId: record.businessId ?? context.businessId,
    createdAt: record.createdAt ?? now,
    updatedAt: now,
    localUpdatedAt: now,
    syncStatus: context.cloudMode ? "pending" : "local_only"
  };
  return [nextRecord, ...(records ?? [])];
}

export function updateLocalRecord<T extends ScopedRepoRecord>(records: T[] | undefined, id: string, patch: Partial<T>, context: RepoContext) {
  const now = new Date().toISOString();
  return (records ?? []).map((record) =>
    record.id === id
      ? {
          ...record,
          ...patch,
          userId: record.userId ?? context.userId,
          businessId: record.businessId ?? context.businessId,
          updatedAt: now,
          localUpdatedAt: now,
          syncStatus: context.cloudMode ? "pending" : record.syncStatus ?? "local_only"
        }
      : record
  );
}

export function removeLocalRecord<T extends { id: string }>(records: T[] | undefined, id: string) {
  return (records ?? []).filter((record) => record.id !== id);
}

export function markPendingSync<T extends ScopedRepoRecord>(record: T, context: RepoContext): T {
  const now = new Date().toISOString();
  return {
    ...record,
    userId: record.userId ?? context.userId,
    businessId: record.businessId ?? context.businessId,
    updatedAt: now,
    localUpdatedAt: now,
    syncStatus: context.cloudMode ? "pending" : "local_only"
  };
}

export async function queueAndTrySync<T extends { id?: string; userId?: string; businessId?: string }>(table: SupabaseTable, record: T, cloudMode: boolean): Promise<RepoResult> {
  if (!record.id || !record.userId) {
    return { ok: false, message: "Record is missing id or userId.", syncStatus: "failed" };
  }
  if (table !== "profiles" && table !== "public_requests" && !record.businessId) {
    return { ok: false, message: "Record is missing businessId.", syncStatus: "failed" };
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

export async function syncRecordToRemote<T extends { id?: string; userId?: string; businessId?: string }>(table: SupabaseTable, record: T, cloudMode: boolean) {
  return queueAndTrySync(table, record, cloudMode);
}
