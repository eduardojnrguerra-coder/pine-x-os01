import { AutomationTemplate } from "@/src/types/automations";

export const defaultAutomationTemplates: AutomationTemplate[] = [
  {
    id: "follow_up_old_quotes",
    title: "Follow up old quotes",
    description: "When a quote is older than 3 days, remind me to follow up.",
    enabled: true,
    settings: { days: 3, showOnHome: true, createReminder: true },
    trigger: "quote_not_followed_up",
    conditions: ["quote_older_than_days"],
    actions: ["suggest_action", "show_home_card", "create_quote_followup"]
  },
  {
    id: "invoice_completed_jobs",
    title: "Invoice completed jobs",
    description: "When a job is marked done, remind me to send an invoice.",
    enabled: true,
    settings: { showOnHome: true, createReminder: true },
    trigger: "job_completed",
    conditions: ["job_completed_no_invoice"],
    actions: ["suggest_action", "show_home_card", "create_invoice_suggestion", "create_reminder"]
  },
  {
    id: "chase_unpaid_invoices",
    title: "Chase unpaid invoices",
    description: "When an invoice is overdue, remind me to send a payment reminder.",
    enabled: true,
    settings: { showOnHome: true, suggestMessage: true, createReminder: true },
    trigger: "invoice_overdue",
    conditions: ["invoice_status_equals_unpaid", "due_date_passed"],
    actions: ["suggest_action", "show_home_card", "draft_whatsapp_message", "create_reminder"]
  },
  {
    id: "update_customers",
    title: "Update customers",
    description: "When a job status changes, suggest a customer update message.",
    enabled: true,
    settings: { showOnHome: true, suggestMessage: true },
    trigger: "job_status_changed",
    conditions: ["customer_has_no_follow_up"],
    actions: ["suggest_action", "show_home_card", "draft_whatsapp_message", "update_latest_job_update"]
  },
  {
    id: "daily_business_summary",
    title: "Daily business summary",
    description: "Every morning, show today's jobs and money waiting.",
    enabled: true,
    settings: { showOnHome: true },
    trigger: "manual_action",
    conditions: [],
    actions: ["suggest_action", "show_home_card"]
  },
  {
    id: "customer_follow_up",
    title: "Customer follow-up",
    description: "If a customer has not booked again in 60 days, remind me to follow up.",
    enabled: false,
    settings: { days: 60, showOnHome: true, suggestMessage: true },
    trigger: "customer_inactive",
    conditions: ["customer_has_no_follow_up"],
    actions: ["suggest_action", "show_home_card", "draft_whatsapp_message"]
  }
];

export function mergeAutomationTemplates(stored?: AutomationTemplate[]) {
  return defaultAutomationTemplates.map((template) => {
    const saved = stored?.find((item) => item.id === template.id);
    return saved ? { ...template, ...saved, settings: { ...template.settings, ...saved.settings } } : template;
  });
}
