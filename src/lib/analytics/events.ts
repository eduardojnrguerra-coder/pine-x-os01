export type AnalyticsEventName =
  | "app_opened"
  | "onboarding_started"
  | "trade_selected"
  | "business_created"
  | "first_customer_created"
  | "first_job_started"
  | "first_job_created"
  | "first_quote_created"
  | "first_invoice_created"
  | "activation_checklist_completed"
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
  | "ai_message_sent"
  | "ai_job_created_from_text"
  | "ai_money_waiting_answered"
  | "ai_custom_automation_suggested"
  | "ai_failed"
  | "upgrade_prompt_seen"
  | "trial_cta_clicked"
  | "pine_x_systems_opened"
  | "pine_x_systems_lead_submitted"
  | "reset_demo_data"
  | "app_error_caught"
  | "business_card_created"
  | "business_card_shared"
  | "public_request_submitted"
  | "quote_sent"
  | "invoice_sent"
  | "review_request_sent"
  | "referral_link_shared"
  | "referral_signup_started"
  | "automation_request_started"
  | "automation_request_submitted"
  | "custom_automation_request_started"
  | "custom_automation_request_submitted"
  | "overdue_invoice_viewed"
  | "quote_followup_sent"
  | "help_tip_opened"
  | "help_article_viewed"
  | "first_invoice_sent"
  | "first_money_waiting_action"
  | "founding_100_joined"
  | "pricing_screen_viewed"
  | "upgrade_modal_shown"
  | "upgrade_started"
  | "upgrade_cancelled"
  | "plan_changed"
  | "subscription_restored"
  | "usage_limit_reached"
  | "founding_100_viewed"
  | "billing_status_warning_shown"
  | "beta_joined"
  | "beta_checklist_started"
  | "business_name_added"
  | "business_logo_upload_started"
  | "business_logo_selected"
  | "business_logo_validation_failed"
  | "business_logo_processing_started"
  | "business_logo_processing_completed"
  | "business_logo_processing_failed"
  | "business_logo_saved"
  | "business_logo_replaced"
  | "business_logo_removed"
  | "business_logo_adjusted"
  | "whatsapp_share_used"
  | "money_waiting_viewed"
  | "ai_assistant_used"
  | "custom_automation_requested"
  | "feedback_submitted"
  | "beta_checklist_completed";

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
  entityType?: "job" | "invoice" | "quote" | "customer" | "assistant" | "automation" | "growth" | "referral" | "review";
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
