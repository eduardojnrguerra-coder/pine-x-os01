export type ContactSyncStatus = "not_connected" | "synced" | "needs_review" | "failed";

export type PhoneContactPreview = {
  deviceContactId?: string;
  name: string;
  phone: string;
  email: string;
  selected: boolean;
  duplicate?: boolean;
};

export type ContactsSyncSettings = {
  status: "not_connected" | "connected" | "permission_denied" | "needs_review";
  saveNewClients: boolean;
  keepLinkedContactsUpdated: boolean;
  askBeforeSaving: boolean;
  lastConnectedAt?: string;
};
