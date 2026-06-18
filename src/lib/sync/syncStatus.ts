import type { AppState } from "@/src/types";
import type { RecordSyncStatus } from "@/src/types/sync";

export function syncLabel(status: RecordSyncStatus) {
  if (status === "syncing") return "Syncing";
  if (status === "synced") return "Synced";
  if (status === "failed") return "Sync failed";
  if (status === "pending") return "Waiting to sync";
  return "Saved on this phone";
}

export function getPendingSyncCount(state: AppState) {
  const rows = [
    ...state.customers,
    ...state.jobs,
    ...(state.documents ?? []),
    ...(state.automationRequests ?? []),
    ...(state.publicRequests ?? []),
    ...(state.customerPortalLinks ?? []),
    ...(state.quoteAcceptances ?? []),
    ...(state.paymentSettings ? [state.paymentSettings] : []),
    ...(state.referrals ?? []),
    ...(state.reviewRequests ?? []),
    ...(state.publicBusinessProfile ? [state.publicBusinessProfile] : [])
  ];
  return rows.filter((row) => {
    const status = (row as { syncStatus?: RecordSyncStatus }).syncStatus;
    return status === "pending" || status === "local_only";
  }).length;
}

export function getFailedSyncCount(state: AppState) {
  const rows = [
    ...state.customers,
    ...state.jobs,
    ...(state.documents ?? []),
    ...(state.automationRequests ?? []),
    ...(state.publicRequests ?? []),
    ...(state.customerPortalLinks ?? []),
    ...(state.quoteAcceptances ?? []),
    ...(state.paymentSettings ? [state.paymentSettings] : []),
    ...(state.referrals ?? []),
    ...(state.reviewRequests ?? []),
    ...(state.publicBusinessProfile ? [state.publicBusinessProfile] : [])
  ];
  return rows.filter((row) => (row as { syncStatus?: RecordSyncStatus }).syncStatus === "failed").length;
}

export function homeSyncLabel(state: AppState) {
  if (state.auth.mode === "demo") return "Saved on this phone";
  if (state.sync.status === "syncing") return "Syncing";
  if (state.sync.status === "failed" || state.sync.failedCount > 0) return "Sync failed";
  if (state.sync.pendingCount > 0) return "Waiting to sync";
  return state.sync.lastSyncAt ? "Synced" : "Saved on this phone";
}
