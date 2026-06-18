import { AppState } from "@/src/types";

export type ScopedRecordCheck = {
  collection: string;
  id: string;
  missing: string[];
};

export function assertScopedRecord(record: { id?: string; userId?: string; businessId?: string; createdAt?: string; updatedAt?: string }, collection = "record") {
  const missing: string[] = [];
  if (!record.userId) missing.push("userId");
  if (!record.businessId) missing.push("businessId");
  if (!record.createdAt) missing.push("createdAt");
  if (!record.updatedAt) missing.push("updatedAt");
  if (__DEV__ && missing.length) {
    console.warn(`[Data safety] ${collection} ${record.id ?? "unknown"} missing ${missing.join(", ")}`);
  }
  return missing;
}

function checkRows(collection: string, rows: Array<Record<string, unknown>> | undefined, requireUpdatedAt = true): ScopedRecordCheck[] {
  return (rows ?? []).flatMap((row) => {
    const missing: string[] = [];
    if (!row.userId) missing.push("userId");
    if (!row.businessId) missing.push("businessId");
    if (!row.createdAt) missing.push("createdAt");
    if (requireUpdatedAt && !row.updatedAt) missing.push("updatedAt");
    return missing.length ? [{ collection, id: String(row.id ?? "unknown"), missing }] : [];
  });
}

export function checkAppScopedRecords(state: AppState): ScopedRecordCheck[] {
  return [
    ...checkRows("customers", state.customers as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("jobs", state.jobs as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("quotes", state.quotes as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("invoices", state.invoices as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("documents", state.documents as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("aiMemory", state.aiMemory as unknown as Array<Record<string, unknown>>),
    ...checkRows("rememberItems", state.rememberItems as unknown as Array<Record<string, unknown>>),
    ...checkRows("referrals", state.referrals as unknown as Array<Record<string, unknown>>),
    ...checkRows("reviewRequests", state.reviewRequests as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("automationRequests", state.automationRequests as unknown as Array<Record<string, unknown>>),
    ...checkRows("integrationConnections", state.integrationConnections as unknown as Array<Record<string, unknown>>),
    ...checkRows("integrationRequests", state.integrationRequests as unknown as Array<Record<string, unknown>>),
    ...checkRows("syncLogs", state.syncLogs as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("webhookEndpoints", state.webhookEndpoints as unknown as Array<Record<string, unknown>>),
    ...checkRows("webhookEvents", state.webhookEvents as unknown as Array<Record<string, unknown>>, false),
    ...checkRows("businessLogo", state.profile.businessLogo ? [state.profile.businessLogo as unknown as Record<string, unknown>] : []),
    ...checkRows("subscription", state.subscription ? [state.subscription as unknown as Record<string, unknown>] : []),
    ...checkRows("monthlyUsage", state.monthlyUsage ? [state.monthlyUsage as unknown as Record<string, unknown>] : [], false)
  ];
}
