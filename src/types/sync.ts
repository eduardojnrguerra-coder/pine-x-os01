export type AuthMode = "demo" | "cloud";

export type CloudAuthState = {
  mode: AuthMode;
  isLoggedIn: boolean;
  userId?: string;
  email?: string;
  businessId?: string;
  businessName?: string;
  supabaseConfigured: boolean;
  sessionRestoredAt?: string;
  lastAuthError?: string;
};

export type RecordSyncStatus = "local_only" | "pending" | "syncing" | "synced" | "failed";

export type AppSyncState = {
  status: RecordSyncStatus;
  lastSyncAt?: string;
  pendingCount: number;
  failedCount: number;
  supabaseStatus: "not_configured" | "connected" | "offline" | "error" | "unknown";
  lastError?: string;
};

