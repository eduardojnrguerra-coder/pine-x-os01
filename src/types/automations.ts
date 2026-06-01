import { Ionicons } from "@expo/vector-icons";

export type AutomationTrigger =
  | "job_created"
  | "job_status_changed"
  | "job_completed"
  | "quote_created"
  | "quote_sent"
  | "quote_not_followed_up"
  | "invoice_created"
  | "invoice_sent"
  | "invoice_overdue"
  | "invoice_paid"
  | "customer_inactive"
  | "reminder_due"
  | "email_received_mock"
  | "manual_action";

export type AutomationCondition =
  | "status_equals_completed"
  | "invoice_status_equals_unpaid"
  | "quote_older_than_days"
  | "job_completed_no_invoice"
  | "customer_has_no_follow_up"
  | "amount_greater_than"
  | "due_date_passed";

export type AutomationAction =
  | "create_reminder"
  | "suggest_action"
  | "show_home_card"
  | "draft_whatsapp_message"
  | "draft_email_message"
  | "create_invoice_suggestion"
  | "create_quote_followup"
  | "add_activity_log"
  | "update_latest_job_update";

export type AutomationTemplateId =
  | "follow_up_old_quotes"
  | "invoice_completed_jobs"
  | "chase_unpaid_invoices"
  | "update_customers"
  | "daily_business_summary"
  | "customer_follow_up";

export type AutomationTemplate = {
  id: AutomationTemplateId;
  title: string;
  description: string;
  enabled: boolean;
  settings: {
    days?: number;
    showOnHome?: boolean;
    suggestMessage?: boolean;
    createReminder?: boolean;
  };
  trigger: AutomationTrigger;
  conditions: AutomationCondition[];
  actions: AutomationAction[];
};

export type AutomationCardKind =
  | "create_invoice"
  | "quote_follow_up"
  | "payment_reminder"
  | "view_job"
  | "customer_update"
  | "new_job"
  | "daily_summary"
  | "customer_follow_up";

export type SmartActionCard = {
  id: string;
  kind: AutomationCardKind;
  title: string;
  text: string;
  buttonLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  priority: number;
  targetId?: string;
  targetType?: "job" | "document" | "customer" | "invoice" | "quote";
  messageDraft?: string;
};

export type AutomationScanResult = {
  cards: SmartActionCard[];
  moneyWaiting: number;
  unpaidInvoices: number;
  quotesWaiting: number;
  completedJobsNotInvoiced: number;
  jobsToday: number;
};
