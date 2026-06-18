export type SupabaseSafeError = {
  message: string;
  code?: string;
  safe: true;
};

export type SupabaseErrorContext =
  | "auth"
  | "login"
  | "signup"
  | "save"
  | "sync"
  | "network"
  | "unknown";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: unknown }).message ?? "");
  }
  return String(error ?? "");
}

function getErrorCode(error: unknown) {
  if (error && typeof error === "object" && "code" in error) {
    return String((error as { code?: unknown }).code ?? "");
  }
  return undefined;
}

export function toSupabaseSafeError(error: unknown, context: SupabaseErrorContext = "unknown"): SupabaseSafeError {
  const rawMessage = getErrorMessage(error).toLowerCase();
  const code = getErrorCode(error);

  if (rawMessage.includes("network") || rawMessage.includes("fetch") || rawMessage.includes("offline")) {
    return { message: "Please check your internet connection.", code, safe: true };
  }

  if (context === "login") {
    return { message: "We could not log you in. Please check your email and password.", code, safe: true };
  }

  if (context === "signup") {
    return { message: "We could not create the account right now. Please try again.", code, safe: true };
  }

  if (context === "save") {
    return { message: "Could not save right now. Your data is still on this device.", code, safe: true };
  }

  if (context === "sync") {
    return { message: "Could not sync. We will try again later.", code, safe: true };
  }

  if (context === "auth") {
    return { message: "Account connection failed. Please try again.", code, safe: true };
  }

  return { message: "Something went wrong connecting to cloud sync. Please try again.", code, safe: true };
}
