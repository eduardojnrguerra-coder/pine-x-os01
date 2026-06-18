import AsyncStorage from "@react-native-async-storage/async-storage";
import { upsertScopedRecord, type SupabaseTable } from "@/src/lib/supabase/sync";
import { toSupabaseSafeError } from "@/src/lib/supabase/errors";
import { AppState } from "@/src/types";
import type { RecordSyncStatus } from "@/src/types/sync";

const SYNC_QUEUE_KEY = "pine-x-pocket-os-sync-queue";

export type SyncQueueItem = {
  id: string;
  userId: string;
  businessId?: string;
  table: string;
  recordId: string;
  operation: "upsert" | "delete";
  status: RecordSyncStatus;
  createdAt: string;
  updatedAt: string;
};

async function readQueue() {
  try {
    const stored = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
    return stored ? JSON.parse(stored) as SyncQueueItem[] : [];
  } catch {
    return [];
  }
}

export async function queueSync(item: Omit<SyncQueueItem, "id" | "status" | "createdAt" | "updatedAt">) {
  const now = new Date().toISOString();
  const entry: SyncQueueItem = {
    ...item,
    id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: "pending",
    createdAt: now,
    updatedAt: now
  };
  const queue = await readQueue();
  const deduped = queue.filter((existing) => !(existing.table === item.table && existing.recordId === item.recordId && existing.operation === item.operation));
  await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify([entry, ...deduped].slice(0, 500)));
  return entry;
}

export async function getSyncQueue() {
  return readQueue();
}

export async function clearSyncQueue() {
  await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
}

function findRecordForQueueItem(state: AppState, item: SyncQueueItem) {
  if (item.table === "customers") return state.customers.find((record) => record.id === item.recordId);
  if (item.table === "jobs") return state.jobs.find((record) => record.id === item.recordId);
  if (item.table === "documents") return state.documents.find((record) => record.id === item.recordId);
  if (item.table === "custom_automation_requests") return state.automationRequests.find((record) => record.id === item.recordId);
  if (item.table === "public_requests") return state.publicRequests.find((record) => record.id === item.recordId);
  if (item.table === "public_business_profiles") return state.publicBusinessProfile?.id === item.recordId ? state.publicBusinessProfile : undefined;
  if (item.table === "customer_portal_links") return state.customerPortalLinks.find((record) => record.id === item.recordId);
  if (item.table === "quote_acceptances") return state.quoteAcceptances.find((record) => record.id === item.recordId);
  if (item.table === "payment_settings") return state.paymentSettings?.id === item.recordId ? state.paymentSettings : undefined;
  if (item.table === "review_requests") return state.reviewRequests.find((record) => record.id === item.recordId);
  if (item.table === "referrals") return state.referrals.find((record) => record.id === item.recordId);
  if (item.table === "integration_connections") return state.integrationConnections.find((record) => record.id === item.recordId);
  if (item.table === "integration_requests") return state.integrationRequests.find((record) => record.id === item.recordId);
  return undefined;
}

export async function processSyncQueue(state: AppState) {
  const queue = await readQueue();
  const results: Array<{ id: string; ok: boolean; message: string }> = [];
  const nextQueue: SyncQueueItem[] = [];

  for (const item of queue) {
    if (item.operation === "delete") {
      nextQueue.push({ ...item, status: "failed", updatedAt: new Date().toISOString() });
      results.push({ id: item.id, ok: false, message: "Delete sync is not implemented yet." });
      continue;
    }

    const record = findRecordForQueueItem(state, item);
    if (!record) {
      nextQueue.push({ ...item, status: "failed", updatedAt: new Date().toISOString() });
      results.push({ id: item.id, ok: false, message: "Local record not found." });
      continue;
    }

    const result = await upsertScopedRecord(item.table as SupabaseTable, record).catch((error) => ({
      ok: false,
      message: toSupabaseSafeError(error, "sync").message
    }));
    if (!result.ok) {
      nextQueue.push({ ...item, status: "failed", updatedAt: new Date().toISOString() });
    }
    results.push({ id: item.id, ok: Boolean(result.ok), message: result.message });
  }

  await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(nextQueue));
  return results;
}
