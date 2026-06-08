import { PlanId } from "@/src/config/plans";
import { effectivePlanId } from "@/src/lib/billing/plans";
import { IntegrationCategory, IntegrationProvider, IntegrationStatus, WebhookEventType } from "@/src/types/integrations";

export type IntegrationCatalogItem = {
  provider: IntegrationProvider;
  name: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
  plan: "free" | "starter" | "pro" | "team" | "custom";
  shortDescription: string;
  setupCopy: string;
  actions: string[];
  helpArticleId?: string;
};

export const webhookEventTypes: WebhookEventType[] = [
  "customer.created",
  "job.created",
  "job.completed",
  "quote.created",
  "quote.sent",
  "quote.accepted",
  "invoice.created",
  "invoice.sent",
  "invoice.overdue",
  "invoice.paid",
  "review.requested",
  "public_request.created",
  "automation_request.submitted"
];

export const integrationCatalog: IntegrationCatalogItem[] = [
  {
    provider: "whatsapp",
    name: "WhatsApp",
    category: "Communication",
    status: "available",
    plan: "free",
    shortDescription: "Share quotes, invoices, reminders, job updates, review requests, and business cards through WhatsApp.",
    setupCopy: "Uses your phone's WhatsApp sharing. Fully automated WhatsApp sending needs a business integration setup.",
    actions: ["Quote message", "Invoice message", "Payment reminder", "Job update", "Review request", "Business card share"],
    helpArticleId: "whatsapp_number"
  },
  { provider: "email", name: "Email", category: "Communication", status: "available", plan: "free", shortDescription: "Prepare email messages for quotes, invoices, and customer updates.", setupCopy: "Uses your phone email app for now.", actions: ["Quote email", "Invoice email"] },
  { provider: "sms", name: "SMS later", category: "Communication", status: "coming_soon", plan: "custom", shortDescription: "SMS reminders can be requested as a custom integration.", setupCopy: "Requires backend SMS provider setup.", actions: ["Request this integration"] },
  { provider: "manual_eft", name: "Manual EFT", category: "Payments", status: "available", plan: "free", shortDescription: "Show banking and payment instructions on invoices.", setupCopy: "Add banking/payment details in business or invoice setup.", actions: ["Payment instructions"], helpArticleId: "invoice_terms" },
  { provider: "payment_links", name: "Payment links", category: "Payments", status: "requires_setup", plan: "starter", shortDescription: "Add a payment link field to invoices.", setupCopy: "Real payment gateway links require provider setup later.", actions: ["Set up payment link"], helpArticleId: "payment_link" },
  { provider: "payfast", name: "PayFast", category: "Payments", status: "coming_soon", plan: "custom", shortDescription: "Payment gateway integration for South African businesses.", setupCopy: "Provider secrets and webhooks must live on the backend.", actions: ["Request this integration"] },
  { provider: "yoco", name: "Yoco", category: "Payments", status: "coming_soon", plan: "custom", shortDescription: "Payment links and payment status can be connected later.", setupCopy: "Provider secrets and webhooks must live on the backend.", actions: ["Request this integration"] },
  { provider: "peach_payments", name: "Peach Payments", category: "Payments", status: "coming_soon", plan: "custom", shortDescription: "Advanced payment integration for larger workflows.", setupCopy: "Requires backend payment integration.", actions: ["Request this integration"] },
  { provider: "accountant_export", name: "Accountant export", category: "Accounting", status: "available", plan: "starter", shortDescription: "Prepare clean export data for an accountant.", setupCopy: "CSV/JSON export structure is prepared.", actions: ["Export data"], helpArticleId: "accountant_export" },
  { provider: "zoho_books", name: "Zoho Books", category: "Accounting", status: "request_this", plan: "custom", shortDescription: "Sync quotes, invoices, and customers with Zoho Books later.", setupCopy: "OAuth and tokens must live on the backend.", actions: ["Request this integration"], helpArticleId: "oauth_connection" },
  { provider: "xero", name: "Xero", category: "Accounting", status: "request_this", plan: "custom", shortDescription: "Sync customers, invoices, and payments with Xero later.", setupCopy: "OAuth and tokens must live on the backend.", actions: ["Request this integration"], helpArticleId: "oauth_connection" },
  { provider: "sage", name: "Sage", category: "Accounting", status: "request_this", plan: "custom", shortDescription: "Connect accounting data with Sage later.", setupCopy: "Requires custom integration scoping.", actions: ["Request this integration"], helpArticleId: "oauth_connection" },
  { provider: "quickbooks", name: "QuickBooks", category: "Accounting", status: "request_this", plan: "custom", shortDescription: "Connect accounting data with QuickBooks later.", setupCopy: "Requires backend OAuth.", actions: ["Request this integration"], helpArticleId: "oauth_connection" },
  { provider: "google_calendar", name: "Google Calendar", category: "Calendar & Maps", status: "requires_setup", plan: "pro", shortDescription: "Add jobs to calendar and prepare Google Calendar OAuth later.", setupCopy: "Calendar export is available now. OAuth sync is future backend work.", actions: ["Calendar export", "OAuth later"], helpArticleId: "calendar_sync" },
  { provider: "google_maps", name: "Google Maps", category: "Calendar & Maps", status: "available", plan: "free", shortDescription: "Open job addresses in Google Maps and get directions.", setupCopy: "Uses a normal map link from the phone.", actions: ["Open address", "Get directions"] },
  { provider: "google_review_link", name: "Google review link", category: "Reviews & Growth", status: "available", plan: "free", shortDescription: "Paste your Google review link and use it in review request messages.", setupCopy: "No Google OAuth is needed for a pasted review link.", actions: ["Set review link"], helpArticleId: "google_review_link" },
  { provider: "google_business_profile", name: "Google Business Profile later", category: "Reviews & Growth", status: "coming_soon", plan: "custom", shortDescription: "Future Google Business Profile OAuth integration.", setupCopy: "OAuth tokens must live on the backend.", actions: ["Request this integration"], helpArticleId: "oauth_connection" },
  { provider: "public_business_card", name: "Public business card", category: "Reviews & Growth", status: "available", plan: "free", shortDescription: "Share a simple public profile with customers.", setupCopy: "Public routing can connect later.", actions: ["Edit profile", "Share card"], helpArticleId: "public_business_profile" },
  { provider: "webhooks", name: "Webhooks", category: "Automations", status: "pro_only", plan: "pro", shortDescription: "Prepare safe outbound webhook events for automations.", setupCopy: "Secrets are not stored in the mobile app. Backend setup is required.", actions: ["Webhook foundation"], helpArticleId: "webhook" },
  { provider: "n8n", name: "n8n / Webhooks", category: "Automations", status: "request_this", plan: "custom", shortDescription: "Connect Pocket OS events to n8n workflows later.", setupCopy: "Webhook secrets must live on the backend.", actions: ["Request this integration"], helpArticleId: "webhook" },
  { provider: "zapier", name: "Zapier later", category: "Automations", status: "coming_soon", plan: "custom", shortDescription: "Zapier-style integrations can be requested later.", setupCopy: "Requires backend app integration.", actions: ["Request this integration"] },
  { provider: "pine_x_custom_automations", name: "Pine X Systems custom automations", category: "Automations", status: "available", plan: "custom", shortDescription: "Request custom dashboards, workflows, reminders, integrations, and automations.", setupCopy: "Pocket OS runs your day. Pine X Systems runs your business.", actions: ["Request Quick Automation"], helpArticleId: "quick_automation" },
  { provider: "csv_import", name: "CSV import", category: "Data", status: "available", plan: "free", shortDescription: "Import customers and jobs from a CSV-style list.", setupCopy: "Always check the preview before importing.", actions: ["Import CSV"], helpArticleId: "csv_import" },
  { provider: "excel_import", name: "Excel import", category: "Data", status: "coming_soon", plan: "starter", shortDescription: "Excel file imports can be connected later.", setupCopy: "File parsing and preview should run safely.", actions: ["Request this integration"], helpArticleId: "csv_import" },
  { provider: "data_export", name: "Export my data", category: "Data", status: "available", plan: "free", shortDescription: "Prepare CSV/JSON export for user-owned data.", setupCopy: "Full export is a launch-readiness placeholder.", actions: ["Export data"] },
  { provider: "accountant_export_pack", name: "Accountant export pack", category: "Data", status: "requires_setup", plan: "starter", shortDescription: "Prepare invoices, quotes, and summaries for an accountant.", setupCopy: "Available as a structured export later.", actions: ["Learn more"], helpArticleId: "accountant_export" }
];

export const integrationCategories: IntegrationCategory[] = ["Communication", "Payments", "Accounting", "Calendar & Maps", "Reviews & Growth", "Automations", "Data"];

export function integrationStatusLabel(status: IntegrationStatus) {
  return status.replace(/_/g, " ");
}

export function planAllowsIntegration(plan: PlanId, item: IntegrationCatalogItem) {
  const effectivePlan = effectivePlanId(plan);
  if (item.plan === "free") return true;
  if (item.plan === "starter") return effectivePlan !== "free";
  if (item.plan === "pro") return ["pro", "team"].includes(effectivePlan);
  if (item.plan === "team") return effectivePlan === "team";
  return false;
}
