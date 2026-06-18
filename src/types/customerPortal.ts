import type { RecordSyncStatus } from "@/src/types/sync";

export type CustomerPortalLinkType = "job" | "quote" | "invoice" | "customer" | "booking";
export type CustomerPortalLinkStatus = "active" | "expired" | "disabled";

export type CustomerPortalLink = {
  id: string;
  userId?: string;
  businessId?: string;
  customerId: string;
  jobId?: string;
  quoteId?: string;
  invoiceId?: string;
  token: string;
  type: CustomerPortalLinkType;
  status: CustomerPortalLinkStatus;
  expiresAt?: string;
  lastViewedAt?: string;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  syncStatus?: RecordSyncStatus;
  lastSyncedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export type QuoteAcceptance = {
  id: string;
  userId?: string;
  businessId?: string;
  quoteId: string;
  customerId?: string;
  acceptedAt: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  createdAt: string;
  syncStatus?: RecordSyncStatus;
};

export type PaymentSettings = {
  id: string;
  userId?: string;
  businessId?: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchCode: string;
  paymentLink: string;
  paymentReferenceInstructions: string;
  createdAt: string;
  updatedAt: string;
  syncStatus?: RecordSyncStatus;
};

export type CustomerPortalSettings = {
  enabled: boolean;
  publicBusinessSlug: string;
};
