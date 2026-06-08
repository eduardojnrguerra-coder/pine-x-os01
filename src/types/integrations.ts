export type IntegrationCategory =
  | "Communication"
  | "Payments"
  | "Accounting"
  | "Calendar & Maps"
  | "Reviews & Growth"
  | "Automations"
  | "Data";

export type IntegrationStatus =
  | "available"
  | "connected"
  | "not_connected"
  | "coming_soon"
  | "request_this"
  | "requires_setup"
  | "pro_only";

export type IntegrationProvider =
  | "whatsapp"
  | "email"
  | "sms"
  | "manual_eft"
  | "payment_links"
  | "payfast"
  | "yoco"
  | "peach_payments"
  | "accountant_export"
  | "zoho_books"
  | "xero"
  | "sage"
  | "quickbooks"
  | "google_calendar"
  | "google_maps"
  | "google_review_link"
  | "google_business_profile"
  | "public_business_card"
  | "webhooks"
  | "n8n"
  | "zapier"
  | "pine_x_custom_automations"
  | "csv_import"
  | "excel_import"
  | "data_export"
  | "accountant_export_pack";

export type IntegrationConnection = {
  id: string;
  userId?: string;
  businessId?: string;
  provider: IntegrationProvider;
  category: IntegrationCategory;
  status: IntegrationStatus;
  connectedAt?: string;
  disconnectedAt?: string;
  lastSyncAt?: string;
  lastError?: string;
  settings: Record<string, string | boolean | number | undefined>;
  createdAt: string;
  updatedAt: string;
};

export type IntegrationRequest = {
  id: string;
  userId?: string;
  businessId?: string;
  providerRequested: string;
  description: string;
  priority: "Just exploring" | "This month" | "This week" | "Urgent";
  budgetRange: "R2,500 - R5,000" | "R5,000 - R10,000" | "R10,000+" | "Not sure yet";
  status: "draft" | "submitted" | "reviewing" | "quoted" | "completed" | "declined";
  createdAt: string;
  updatedAt: string;
};

export type SyncLog = {
  id: string;
  userId?: string;
  businessId?: string;
  provider: IntegrationProvider;
  direction: "inbound" | "outbound";
  entityType: "customer" | "job" | "quote" | "invoice" | "review" | "public_request" | "automation_request";
  entityId?: string;
  status: "queued" | "sent" | "failed" | "skipped";
  message: string;
  createdAt: string;
};

export type WebhookEventType =
  | "customer.created"
  | "job.created"
  | "job.completed"
  | "quote.created"
  | "quote.sent"
  | "quote.accepted"
  | "invoice.created"
  | "invoice.sent"
  | "invoice.overdue"
  | "invoice.paid"
  | "review.requested"
  | "public_request.created"
  | "automation_request.submitted";

export type WebhookEndpoint = {
  id: string;
  userId?: string;
  businessId?: string;
  name: string;
  url: string;
  events: WebhookEventType[];
  secret?: string;
  status: "active" | "paused" | "draft";
  createdAt: string;
  updatedAt: string;
};

export type WebhookEvent = {
  id: string;
  userId?: string;
  businessId?: string;
  eventType: WebhookEventType;
  payloadPreview: string;
  status: "queued" | "sent" | "failed";
  sentAt?: string;
  createdAt: string;
};
