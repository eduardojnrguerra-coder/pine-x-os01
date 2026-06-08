import AsyncStorage from "@react-native-async-storage/async-storage";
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

