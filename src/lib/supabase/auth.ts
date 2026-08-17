import { supabase, isSupabaseConfigured } from "@/src/lib/supabase/client";
import { toSupabaseSafeError } from "@/src/lib/supabase/errors";
import { isProductionEnvironment } from "@/src/lib/featureFlags";

export type AuthResult = {
  ok: boolean;
  userId?: string;
  email?: string;
  sessionRestored?: boolean;
  mock?: boolean;
  message: string;
};

function mockUserId(email: string) {
  return `mock-${email.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "user"}`;
}

export async function signUpWithEmailPassword(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured() || !supabase) {
    if (isProductionEnvironment()) {
      return { ok: false, message: "Cloud accounts are not available right now. Please try again later." };
    }
    return { ok: true, userId: mockUserId(email), email, mock: true, message: "Supabase env is not configured. A local cloud-account stub was created for testing." };
  }
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { ok: false, message: toSupabaseSafeError(error).message };
  return { ok: true, userId: data.user?.id, email: data.user?.email ?? email, message: "Account created. Check email confirmation settings in Supabase if login is blocked." };
}

export async function loginWithEmailPassword(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured() || !supabase) {
    if (isProductionEnvironment()) {
      return { ok: false, message: "Cloud accounts are not available right now. Please try again later." };
    }
    return { ok: true, userId: mockUserId(email), email, mock: true, message: "Supabase env is not configured. Logged in using a local cloud-account stub." };
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: toSupabaseSafeError(error).message };
  return { ok: true, userId: data.user?.id, email: data.user?.email ?? email, message: "Logged in." };
}

export async function logoutSupabase() {
  if (supabase) await supabase.auth.signOut();
}

export async function restoreAuthSession(): Promise<AuthResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, message: "Supabase is not configured." };
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) return { ok: false, message: toSupabaseSafeError(error).message };
  const user = data.session?.user;
  if (!user) return { ok: false, message: "No saved session." };
  return { ok: true, userId: user.id, email: user.email, sessionRestored: true, message: "Session restored." };
}

export async function sendPasswordReset(email: string) {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: true, message: "Password reset placeholder. Configure Supabase env to send real reset emails." };
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  return error ? { ok: false, message: toSupabaseSafeError(error).message } : { ok: true, message: "Password reset email requested." };
}

