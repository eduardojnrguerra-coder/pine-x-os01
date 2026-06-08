import type { IncomingMessage } from "http";

export type AuthContext = {
  ok: boolean;
  userId?: string;
  businessId?: string;
  error?: string;
};

export async function verifyRequest(request: IncomingMessage, body: Record<string, unknown> = {}): Promise<AuthContext> {
  const authHeader = request.headers.authorization;
  const userId = typeof body.userId === "string" ? body.userId : undefined;
  const businessId = typeof body.businessId === "string" ? body.businessId : undefined;

  if (process.env.SUPABASE_SERVICE_ROLE_KEY && !authHeader) {
    return { ok: false, error: "Missing authorization token." };
  }

  // Production hook: verify the bearer token with Supabase or your auth provider,
  // then derive userId/businessId from trusted claims instead of request body.
  return {
    ok: true,
    userId: userId ?? "anonymous",
    businessId
  };
}
