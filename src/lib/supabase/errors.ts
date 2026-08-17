export type SupabaseSafeError = {
  message: string;
  code?: string;
  safe: true;
};

export function toSupabaseSafeError(error: unknown): SupabaseSafeError {
  if (error && typeof error === "object" && "message" in error) {
    return { message: String((error as { message?: unknown }).message ?? "Supabase request failed"), safe: true };
  }
  return { message: "Supabase request failed", safe: true };
}

