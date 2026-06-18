import { supabase, isSupabaseConfigured } from "@/src/lib/supabase/client";
import { toSupabaseSafeError } from "@/src/lib/supabase/errors";
import { PublicBusinessProfile, PublicRequest } from "@/src/types/growth";

export async function testSupabaseConnection() {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, status: "not_configured" as const, message: "Supabase URL or anon key is missing." };
  }
  try {
    const { error } = await supabase.from("profiles").select("id").limit(1);
    if (error) return { ok: false, status: "error" as const, message: toSupabaseSafeError(error, "sync").message };
    return { ok: true, status: "connected" as const, message: "Supabase reachable." };
  } catch (error) {
    return { ok: false, status: "offline" as const, message: toSupabaseSafeError(error, "network").message };
  }
}

export type SupabaseTable =
  | "profiles"
  | "businesses"
  | "business_members"
  | "customers"
  | "jobs"
  | "quotes"
  | "quote_items"
  | "invoices"
  | "invoice_items"
  | "reminders"
  | "documents"
  | "custom_automation_requests"
  | "support_reports"
  | "customer_portal_links"
  | "quote_acceptances"
  | "payment_settings"
  | "public_business_profiles"
  | "public_requests"
  | "review_requests"
  | "referrals"
  | "integration_connections"
  | "integration_requests"
  | "app_settings"
  | "pricebook_items";

const businessOwnedTables = new Set<SupabaseTable>([
  "businesses",
  "business_members",
  "customers",
  "jobs",
  "quotes",
  "quote_items",
  "invoices",
  "invoice_items",
  "reminders",
  "documents",
  "custom_automation_requests",
  "support_reports",
  "customer_portal_links",
  "quote_acceptances",
  "payment_settings",
  "public_business_profiles",
  "review_requests",
  "referrals",
  "integration_connections",
  "integration_requests",
  "app_settings",
  "pricebook_items"
]);

function toSnakeCase(key: string) {
  return key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function toSupabaseRecord(record: Record<string, unknown>) {
  return Object.entries(record).reduce<Record<string, unknown>>((payload, [key, value]) => {
    if (value === undefined) return payload;
    payload[toSnakeCase(key)] = value;
    return payload;
  }, {});
}

export async function upsertScopedRecord<T extends { id?: string; userId?: string; businessId?: string }>(table: SupabaseTable, record: T) {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, status: "not_configured" as const, message: "Supabase is not configured." };
  }
  const scopedRecord = record as T & { user_id?: string; business_id?: string };
  const userId = record.userId ?? scopedRecord.user_id;
  const businessId = record.businessId ?? scopedRecord.business_id;
  if (businessOwnedTables.has(table) && (!userId || !businessId)) {
    return { ok: false, status: "missing_scope" as const, message: "This record needs userId and businessId before cloud sync." };
  }
  const payload = toSupabaseRecord(record as Record<string, unknown>);
  const { error } = await supabase.from(table).upsert(payload);
  return error ? { ok: false, status: "failed" as const, message: toSupabaseSafeError(error, "sync").message } : { ok: true, status: "synced" as const, message: "Synced." };
}

export async function syncPublicBusinessProfile(profile: PublicBusinessProfile) {
  if (!profile.userId || !profile.businessId) {
    return { ok: false, status: "missing_scope" as const, message: "Public profile needs userId and businessId before cloud sync." };
  }
  return upsertScopedRecord("public_business_profiles", {
    id: profile.id,
    user_id: profile.userId,
    business_id: profile.businessId,
    slug: profile.slug,
    business_name: profile.businessName,
    logo_uri: profile.logoUri,
    description: profile.description,
    services: profile.services,
    area_served: profile.areaServed,
    phone: profile.phone,
    whatsapp: profile.whatsapp,
    email: profile.email,
    opening_hours: profile.openingHours,
    review_link: profile.reviewLink,
    is_published: profile.isPublished,
    branding_enabled: profile.brandingEnabled,
    updated_at: new Date().toISOString()
  });
}

export async function syncPublicRequest(request: PublicRequest) {
  if (!request.businessId) {
    return { ok: false, status: "missing_scope" as const, message: "Public request needs businessId before cloud sync." };
  }
  return upsertScopedRecord("public_requests", {
    id: request.id,
    business_id: request.businessId,
    user_id: request.userId,
    customer_name: request.customerName,
    customer_phone: request.customerPhone,
    service_needed: request.serviceNeeded,
    address: request.address,
    preferred_date: request.preferredDate,
    message: request.message,
    status: request.status,
    created_at: request.createdAt,
    updated_at: request.updatedAt ?? request.createdAt
  });
}
