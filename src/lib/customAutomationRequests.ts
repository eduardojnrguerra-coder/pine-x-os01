import Constants from "expo-constants";
import { AutomationRequest, AutomationRequestBudgetRange, AutomationRequestUrgency } from "@/src/types/automationRequests";

const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

export const automationExampleCards = [
  "Automatic quote follow-ups",
  "Overdue invoice reminders",
  "Customer WhatsApp updates",
  "Job status notifications",
  "Monthly reports",
  "Custom forms",
  "Spreadsheet imports",
  "Stock or parts tracking",
  "Booking workflows",
  "Staff task reminders",
  "Custom dashboards",
  "Integrations with existing tools"
];

export const automationBudgetOptions: AutomationRequestBudgetRange[] = [
  "R2,500 - R5,000",
  "R5,000 - R10,000",
  "R10,000+",
  "Not sure yet"
];

export const automationUrgencyOptions: AutomationRequestUrgency[] = [
  "Just exploring",
  "This month",
  "This week",
  "Urgent"
];

export const pineXSupportEmail =
  processEnv?.EXPO_PUBLIC_PINE_X_SUPPORT_EMAIL ??
  extra.EXPO_PUBLIC_PINE_X_SUPPORT_EMAIL ??
  processEnv?.PINE_X_SUPPORT_EMAIL ??
  extra.PINE_X_SUPPORT_EMAIL ??
  "hello@pinexsystems.co.za";

export const pineXWhatsAppUrl =
  processEnv?.EXPO_PUBLIC_PINE_X_WHATSAPP_URL ??
  extra.EXPO_PUBLIC_PINE_X_WHATSAPP_URL ??
  processEnv?.PINE_X_WHATSAPP_URL ??
  extra.PINE_X_WHATSAPP_URL ??
  "";

const automationIntentPatterns = [
  /custom automation/i,
  /integration/i,
  /workflow/i,
  /connect.+app/i,
  /automatic whatsapp/i,
  /custom report/i,
  /stock tracking/i,
  /staff workflow/i,
  /advanced reminder/i,
  /custom dashboard/i,
  /booking workflow/i,
  /stock/i,
  /report/i,
  /whatsapp automation/i,
  /custom reminder/i,
  /every\s+\d+\s*(day|days|week|weeks|month|months)/i,
  /automatically remind/i,
  /automatic follow[- ]?up/i,
  /automatic update/i
];

export function looksLikeCustomAutomationRequest(message: string) {
  return automationIntentPatterns.some((pattern) => pattern.test(message));
}

export function automationSuggestionCopy(message: string) {
  if (/every\s+\d+\s*(month|months)/i.test(message) || /book a service/i.test(message)) {
    return "That sounds like a custom rebooking automation. Pocket OS can help you request this from Pine X Systems.";
  }
  if (/whatsapp/i.test(message)) {
    return "That sounds like a custom customer update workflow. Pocket OS can help you request this from Pine X Systems.";
  }
  if (/report/i.test(message) || /dashboard/i.test(message)) {
    return "That sounds like a custom reporting workflow. Pocket OS can help you request this from Pine X Systems.";
  }
  return "Pine X Systems can build this as a quick custom automation.";
}

export function requestTitleFromMessage(message: string) {
  const cleaned = message.trim().replace(/\s+/g, " ");
  if (!cleaned) return "Quick automation request";
  return cleaned.length > 70 ? `${cleaned.slice(0, 67).trim()}...` : cleaned;
}

export function buildAutomationWhatsAppMessage(request: Pick<AutomationRequest, "businessName" | "contactName" | "description" | "locationInApp" | "currentProcess" | "budgetRange" | "urgency">) {
  return [
    "Hi Pine X Systems, I want to request a quick automation for my Pocket OS account.",
    "",
    `Business: ${request.businessName || "-"}`,
    `Name: ${request.contactName || "-"}`,
    `Automation needed: ${request.description || "-"}`,
    `Where in Pocket OS: ${request.locationInApp || "-"}`,
    `Current process: ${request.currentProcess || "-"}`,
    `Budget: ${request.budgetRange || "-"}`,
    `Urgency: ${request.urgency || "-"}`
  ].join("\n");
}

export function buildMailtoUrl(request?: Partial<AutomationRequest>) {
  const subject = encodeURIComponent("Pocket OS quick automation request");
  const body = request ? encodeURIComponent(buildAutomationWhatsAppMessage({
    businessName: request.businessName ?? "",
    contactName: request.contactName ?? "",
    description: request.description ?? "",
    locationInApp: request.locationInApp ?? "",
    currentProcess: request.currentProcess ?? "",
    budgetRange: request.budgetRange ?? "Not sure yet",
    urgency: request.urgency ?? "Just exploring"
  })) : "";
  return `mailto:${pineXSupportEmail}?subject=${subject}${body ? `&body=${body}` : ""}`;
}

export function buildWhatsAppUrl(request?: Partial<AutomationRequest>) {
  if (!pineXWhatsAppUrl) return "";
  if (!request) return pineXWhatsAppUrl;
  const text = encodeURIComponent(buildAutomationWhatsAppMessage({
    businessName: request.businessName ?? "",
    contactName: request.contactName ?? "",
    description: request.description ?? "",
    locationInApp: request.locationInApp ?? "",
    currentProcess: request.currentProcess ?? "",
    budgetRange: request.budgetRange ?? "Not sure yet",
    urgency: request.urgency ?? "Just exploring"
  }));
  return pineXWhatsAppUrl.includes("?") ? `${pineXWhatsAppUrl}&text=${text}` : `${pineXWhatsAppUrl}?text=${text}`;
}

export function buildAutomationRequestPayload(request: AutomationRequest) {
  return {
    id: request.id,
    userId: request.userId,
    businessId: request.businessId,
    businessName: request.businessName,
    contactName: request.contactName,
    email: request.email,
    whatsapp: request.whatsapp,
    title: request.title,
    description: request.description,
    locationInApp: request.locationInApp,
    currentProcess: request.currentProcess,
    frequency: request.frequency,
    urgency: request.urgency,
    budgetRange: request.budgetRange,
    attachmentUris: request.attachmentUris,
    status: request.status,
    estimatedPriceRange: request.estimatedPriceRange,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt
  };
}
