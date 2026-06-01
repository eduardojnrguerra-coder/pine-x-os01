export type AnalyticsEventName =
  | "app_opened"
  | "onboarding_started"
  | "trade_selected"
  | "first_job_started"
  | "first_job_created"
  | "onboarding_completed"
  | "quick_job_opened"
  | "quick_job_created"
  | "job_detail_opened"
  | "job_marked_done"
  | "job_update_added"
  | "quote_created"
  | "invoice_created"
  | "vat_enabled"
  | "invoice_sent_placeholder"
  | "payment_marked_paid"
  | "automation_card_seen"
  | "automation_action_clicked"
  | "assistant_opened"
  | "assistant_message_sent"
  | "assistant_action_clicked"
  | "upgrade_prompt_seen"
  | "trial_cta_clicked"
  | "pine_x_systems_opened"
  | "pine_x_systems_lead_submitted"
  | "reset_demo_data"
  | "app_error_caught";

export type FlowTimerName =
  | "time_to_first_job"
  | "time_to_quick_job_created"
  | "time_to_invoice_created";

export type AnalyticsPayload = {
  screen?: string;
  status?: string;
  plan?: string;
  count?: number;
  elapsedMs?: number;
  entityType?: "job" | "invoice" | "quote" | "customer" | "assistant" | "automation";
  source?: string;
};

export type AnalyticsEvent = {
  id: string;
  name: AnalyticsEventName;
  createdAt: string;
  payload: AnalyticsPayload;
};

export type FlowTimerResult = {
  name: FlowTimerName;
  startedAt: string;
  completedAt?: string;
  elapsedMs?: number;
};
