export type GatewayIntent =
  | "create_job"
  | "money_waiting"
  | "today"
  | "reminder"
  | "quote"
  | "invoice"
  | "custom_automation"
  | "help_article"
  | "general";

export type GatewaySuggestedAction = {
  type: string;
  label: string;
  payload?: Record<string, unknown>;
};

export type GatewayStructuredResponse = {
  ok: boolean;
  answer: string;
  intent: GatewayIntent;
  suggestedActions: GatewaySuggestedAction[];
  confidence: number;
  contextUsed: string[];
  model?: string;
  responseTimeMs?: number;
  fallbackUsed?: boolean;
};

export type GatewayErrorResponse = {
  ok: false;
  error: "rate_limited" | "ai_timeout" | "ai_unavailable" | "unauthorized" | "gateway_error";
  message: string;
};

