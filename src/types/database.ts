export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type TimestampFields = {
  created_at: string;
  updated_at: string;
};

export type ScopedFields = TimestampFields & {
  id: string;
  user_id: string;
  business_id: string;
};

export type SyncFields = {
  sync_status?: "local_only" | "pending" | "syncing" | "synced" | "failed";
  last_synced_at?: string | null;
  local_updated_at?: string | null;
  remote_updated_at?: string | null;
};

export type ProfileRow = TimestampFields & {
  id: string;
  email: string | null;
  display_name: string | null;
  default_business_id: string | null;
};

export type BusinessRow = ScopedFields & {
  business_name: string;
  owner_name: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  service_area: string | null;
  business_type: string | null;
  logo_uri: string | null;
  vat_registered: boolean;
  vat_number: string | null;
  banking_details: string | null;
  payment_link: string | null;
};

export type BusinessMemberRow = ScopedFields & {
  role: "owner" | "admin" | "staff";
  status: "active" | "invited" | "removed";
};

export type CustomerRow = ScopedFields & SyncFields & {
  name: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  last_contacted_at: string | null;
  follow_up_due_at: string | null;
};

export type JobRow = ScopedFields & SyncFields & {
  customer_id: string | null;
  title: string;
  description: string | null;
  status: string;
  scheduled_at: string | null;
  due_date: string | null;
  address: string | null;
  notes: string | null;
  quote_id: string | null;
  invoice_id: string | null;
  amount: number | null;
  payment_status: string | null;
};

export type QuoteRow = ScopedFields & SyncFields & {
  customer_id: string | null;
  job_id: string | null;
  quote_number: string;
  status: "draft" | "sent" | "accepted" | "declined" | "expired";
  subtotal: number;
  tax: number;
  total: number;
  valid_until: string | null;
  sent_at: string | null;
  accepted_at: string | null;
};

export type QuoteItemRow = ScopedFields & {
  quote_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  discount: number;
  line_total: number;
};

export type InvoiceRow = ScopedFields & SyncFields & {
  customer_id: string | null;
  job_id: string | null;
  invoice_number: string;
  status: "draft" | "sent" | "unpaid" | "part_paid" | "paid" | "overdue" | "cancelled";
  subtotal: number;
  tax: number;
  total: number;
  due_date: string | null;
  sent_at: string | null;
  paid_at: string | null;
};

export type InvoiceItemRow = ScopedFields & {
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  discount: number;
  line_total: number;
};

export type ReminderRow = ScopedFields & SyncFields & {
  title: string;
  due_at: string | null;
  status: "pending" | "done" | "cancelled";
};

export type DocumentRow = ScopedFields & SyncFields & {
  type: "Quote" | "Invoice" | "Tax Invoice";
  number: string;
  status: string;
  customer_id: string | null;
  job_id: string | null;
  subtotal: number;
  vat_amount: number;
  total: number;
  payload: Json;
};

export type AiMemoryRow = ScopedFields & {
  key: string;
  value: Json;
  source: string | null;
};

export type AiChatRow = ScopedFields & {
  screen: string;
  role: "user" | "assistant" | "system";
  safe_summary: string;
  created_at: string;
  updated_at: string;
};

export type PublicBusinessProfileRow = ScopedFields & SyncFields & {
  slug: string;
  business_name: string;
  logo_uri: string | null;
  description: string | null;
  services: string[];
  area_served: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  opening_hours: string | null;
  review_link: string | null;
  is_published: boolean;
  branding_enabled: boolean;
};

export type PublicRequestRow = TimestampFields & {
  id: string;
  user_id: string | null;
  business_id: string;
  customer_name: string;
  customer_phone: string | null;
  service_needed: string;
  address: string | null;
  preferred_date: string | null;
  message: string | null;
  status: "new" | "reviewing" | "converted_to_job" | "converted_to_quote" | "closed";
};

export type CustomerPortalLinkRow = ScopedFields & SyncFields & {
  customer_id: string;
  job_id: string | null;
  quote_id: string | null;
  invoice_id: string | null;
  token: string;
  type: "job" | "quote" | "invoice" | "customer" | "booking";
  status: "active" | "expired" | "disabled";
  expires_at: string | null;
  last_viewed_at: string | null;
  view_count: number;
};

export type QuoteAcceptanceRow = ScopedFields & SyncFields & {
  quote_id: string;
  customer_id: string | null;
  accepted_at: string;
  customer_name: string;
  customer_phone: string;
  notes: string | null;
};

export type PaymentSettingsRow = ScopedFields & SyncFields & {
  bank_name: string | null;
  account_name: string | null;
  account_number: string | null;
  branch_code: string | null;
  payment_link: string | null;
  payment_reference_instructions: string | null;
};

export type ReviewRequestRow = ScopedFields & SyncFields & {
  customer_id: string | null;
  job_id: string | null;
  channel: "whatsapp" | "copy" | "saved";
  message: string;
  status: "draft" | "sent" | "saved";
  sent_at: string | null;
};

export type ReferralRow = ScopedFields & SyncFields & {
  referral_code: string;
  referral_link: string;
  referred_by: string | null;
  referred_user_id: string | null;
  status: "clicked" | "signed_up" | "trial_started" | "paid" | "rewarded";
  reward_status: "pending" | "earned" | "redeemed";
};

export type CustomAutomationRequestRow = ScopedFields & SyncFields & {
  business_name: string;
  contact_name: string;
  email: string;
  whatsapp: string;
  title: string;
  description: string;
  location_in_app: string;
  current_process: string;
  frequency: string;
  urgency: string;
  budget_range: string;
  attachment_uris: string[];
  status: "draft" | "submitted" | "reviewing" | "quoted" | "deposit_paid" | "in_progress" | "completed" | "declined";
  estimated_price_range: string | null;
};

export type IntegrationConnectionRow = ScopedFields & {
  provider: string;
  category: string;
  status: string;
  connected_at: string | null;
  disconnected_at: string | null;
  last_sync_at: string | null;
  last_error: string | null;
  settings: Json;
};

export type IntegrationRequestRow = ScopedFields & {
  provider_requested: string;
  description: string;
  priority: string;
  budget_range: string;
  status: string;
};

export type SupportReportRow = ScopedFields & SyncFields & {
  description: string;
  screen: string | null;
  urgency: string;
  contact_allowed: boolean;
  contact: string | null;
  safe_context: Json;
  status: "submitted" | "reviewing" | "resolved" | "closed";
};

export type SubscriptionRow = ScopedFields & {
  plan_id: "free" | "starter" | "pro" | "team" | "founding_100";
  status: "free" | "trialing" | "active" | "past_due" | "cancelled" | "expired" | "unknown";
  provider: "mock" | "revenuecat" | "app_store" | "google_play" | "backend";
  provider_customer_id: string | null;
  provider_subscription_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  is_founding_100: boolean;
};

export type UsageCounterRow = ScopedFields & {
  month: string;
  customers_count: number;
  active_jobs_count: number;
  quotes_created: number;
  invoices_created: number;
  ai_messages_used: number;
  exports_used: number;
};

export type AppSettingsRow = ScopedFields & {
  notification_settings: Json;
  ai_settings: Json;
  invoice_settings: Json;
  feature_flags: Json;
};

export type HelpEventRow = ScopedFields & {
  article_id: string;
  screen: string | null;
  action: "opened" | "viewed" | "completed";
};

export type SafeAnalyticsEventRow = ScopedFields & {
  event_name: string;
  properties: Json;
};

export type DatabaseTables = {
  profiles: ProfileRow;
  businesses: BusinessRow;
  business_members: BusinessMemberRow;
  customers: CustomerRow;
  jobs: JobRow;
  quotes: QuoteRow;
  quote_items: QuoteItemRow;
  invoices: InvoiceRow;
  invoice_items: InvoiceItemRow;
  reminders: ReminderRow;
  documents: DocumentRow;
  ai_memory: AiMemoryRow;
  ai_chats: AiChatRow;
  public_business_profiles: PublicBusinessProfileRow;
  public_requests: PublicRequestRow;
  customer_portal_links: CustomerPortalLinkRow;
  quote_acceptances: QuoteAcceptanceRow;
  payment_settings: PaymentSettingsRow;
  review_requests: ReviewRequestRow;
  referrals: ReferralRow;
  custom_automation_requests: CustomAutomationRequestRow;
  integration_connections: IntegrationConnectionRow;
  integration_requests: IntegrationRequestRow;
  support_reports: SupportReportRow;
  subscriptions: SubscriptionRow;
  usage_counters: UsageCounterRow;
  app_settings: AppSettingsRow;
  help_events: HelpEventRow;
  analytics_events_safe: SafeAnalyticsEventRow;
};

export type DatabaseTableName = keyof DatabaseTables;
export type BusinessOwnedTableName = Exclude<DatabaseTableName, "profiles" | "public_requests">;
