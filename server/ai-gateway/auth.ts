import type { IncomingMessage } from "http";
import { createClient } from "@supabase/supabase-js";

export type AuthContext = {
  ok: boolean;
  userId?: string;
  businessId?: string;
  error?: string;
};

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const authClient = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })
  : undefined;

const adminClient = supabaseUrl && supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, { auth: { persistSession: false } })
  : undefined;

function extractBearerToken(request: IncomingMessage) {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return undefined;
  const token = header.slice("Bearer ".length).trim();
  return token.length ? token : undefined;
}

async function resolveBusinessId(userId: string, claimedBusinessId?: string) {
  if (!adminClient) return claimedBusinessId;

  const { data, error } = await adminClient
    .from("business_members")
    .select("business_id")
    .eq("user_id", userId)
    .eq("status", "active");

  if (error || !data?.length) return undefined;

  const memberBusinessIds = data.map((row) => row.business_id as string);
  if (claimedBusinessId && memberBusinessIds.includes(claimedBusinessId)) return claimedBusinessId;
  return memberBusinessIds[0];
}

export async function verifyRequest(request: IncomingMessage, body: Record<string, unknown> = {}): Promise<AuthContext> {
  if (!authClient) {
    return { ok: false, error: "Gateway auth is not configured." };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, error: "Missing authorization token." };
  }

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) {
    return { ok: false, error: "Invalid or expired token." };
  }

  const claimedBusinessId = typeof body.businessId === "string" ? body.businessId : undefined;
  const businessId = await resolveBusinessId(data.user.id, claimedBusinessId);

  return {
    ok: true,
    userId: data.user.id,
    businessId
  };
}
