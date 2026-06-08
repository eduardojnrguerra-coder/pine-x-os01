import { supabase, isSupabaseConfigured } from "@/src/lib/supabase/client";
import { toSupabaseSafeError } from "@/src/lib/supabase/errors";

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

export type SupabaseTable = "customers" | "jobs" | "documents" | "custom_automation_requests" | "support_reports";

export async function upsertScopedRecord<T extends { id?: string; userId?: string; businessId?: string }>(table: SupabaseTable, record: T) {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, status: "not_configured" as const, message: "Supabase is not configured." };
  }
  const { error } = await supabase.from(table).upsert(record);
  return error ? { ok: false, status: "failed" as const, message: toSupabaseSafeError(error).message } : { ok: true, status: "synced" as const, message: "Synced." };
}

