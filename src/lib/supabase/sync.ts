import { supabase, isSupabaseConfigured } from "@/src/lib/supabase/client";
import { toSupabaseSafeError } from "@/src/lib/supabase/errors";
import { PublicBusinessProfile, PublicRequest } from "@/src/types/growth";

export async function testSupabaseConnection() {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, status: "not_configured" as const, message: "Supabase URL or anon key is missing." };
  }
  try {
    const { error } = await supabase.from("profiles").select("id").limit(1);
    if (error) return { ok: false, status: "error" as const, message: toSupabaseSafeError(error).message };
    return { ok: true, status: "connected" as const, message: "Supabase reachable." };
  } catch (error) {
    return { ok: false, status: "offline" as const, message: toSupabaseSafeError(error).message };
  }
}

export type SupabaseTable = "customers" | "jobs" | "documents" | "custom_automation_requests" | "support_reports" | "public_business_profiles" | "public_requests" | "pricebook_items";

export async function upsertScopedRecord<T extends { id?: string; userId?: string; businessId?: string }>(table: SupabaseTable, record: T) {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, status: "not_configured" as const, message: "Supabase is not configured." };
  }
  const { error } = await supabase.from(table).upsert(record);
  return error ? { ok: false, status: "failed" as const, message: toSupabaseSafeError(error).message } : { ok: true, status: "synced" as const, message: "Synced." };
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
    customer_name: request.customerName,
    customer_phone: request.customerPhone,
    service_needed: request.serviceNeeded,
    address: request.address,
    preferred_date: request.preferredDate,
    message: request.message,
    status: request.status,
    created_at: request.createdAt
  });
}
