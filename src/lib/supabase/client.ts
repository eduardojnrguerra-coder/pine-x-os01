import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function assertNoServiceRoleKey() {
  const exposed = Object.keys(process.env).filter((key) => key.includes("SUPABASE") && key.toLowerCase().includes("service"));
  if (__DEV__ && exposed.length) {
    console.warn("[Supabase safety] Service role key-like env variable is visible to the app:", exposed.join(", "));
  }
  return exposed.length === 0;
}

export const supabase: SupabaseClient | undefined = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
      }
    })
  : undefined;

