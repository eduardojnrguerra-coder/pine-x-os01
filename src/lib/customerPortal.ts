import type { Customer, Job, MoneyDocument } from "@/src/types";
import type { PaymentSettings } from "@/src/types/customerPortal";

export const CUSTOMER_PORTAL_BASE_URL = "https://pocket.pinexsystems.co.za/c";
export const PUBLIC_JOB_BASE_URL = "https://pocket.pinexsystems.co.za/job";

const tokenAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

function secureRandomBytes(length: number) {
  const cryptoApi = globalThis.crypto as Crypto | undefined;
  if (cryptoApi?.getRandomValues) {
    const bytes = new Uint8Array(length);
    cryptoApi.getRandomValues(bytes);
    return bytes;
  }

  if (__DEV__) {
    console.warn("[Customer Portal] crypto.getRandomValues is unavailable. Using development fallback token generation.");
    return Uint8Array.from({ length }, () => Math.floor(Math.random() * 256));
  }

  throw new Error("Secure customer portal token generation is unavailable.");
}

export function createPortalToken(prefix = "px") {
  const bytes = secureRandomBytes(24);
  const token = Array.from(bytes, (byte) => tokenAlphabet[byte % tokenAlphabet.length]).join("");
  return `${prefix}_${token}`;
}

export function customerPortalUrl(token: string) {
  return `${CUSTOMER_PORTAL_BASE_URL}/${encodeURIComponent(token)}`;
}

export function publicJobUrl(token: string) {
  return `${PUBLIC_JOB_BASE_URL}/${encodeURIComponent(token)}`;
}

export function customerFriendlyJobStatus(status: Job["status"]) {
  if (status === "Quoted" || status === "Waiting for Approval") return "Quote sent";
  if (status === "Approved" || status === "Booked" || status === "Scheduled") return "Booking confirmed";
  if (status === "In Progress" || status === "On Site" || status === "Work In Progress" || status === "Diagnosing") return "Work in progress";
  if (status === "Completed" || status === "Ready for Collection" || status === "Collected") return "Work completed";
  if (status === "Invoiced") return "Invoice sent";
  if (status === "Paid") return "Payment received";
  if (status === "Cancelled") return "Closed";
  return "Request received";
}

export const customerStatusTimeline = [
  "Request received",
  "Quote sent",
  "Booking confirmed",
  "Work scheduled",
  "Work in progress",
  "Work completed",
  "Invoice sent",
  "Payment received",
  "Closed"
];

export function buildJobShareMessage(input: { businessName: string; job: Job; customer?: Customer; token: string }) {
  return [
    `Hi ${input.customer?.name ?? input.job.customerName ?? "there"}, here is your job update from ${input.businessName}:`,
    "",
    `${input.job.title}`,
    `Status: ${customerFriendlyJobStatus(input.job.status)}`,
    publicJobUrl(input.token)
  ].join("\n");
}

export function buildDocumentShareMessage(input: { document: MoneyDocument; token: string }) {
  const label = input.document.type === "Quote" ? "quote" : "invoice";
  return [
    `Hi ${input.document.customerName}, here is your ${label} from ${input.document.businessName}:`,
    "",
    `${input.document.type} #${input.document.number}`,
    `Total: R${input.document.total.toLocaleString("en-ZA", { maximumFractionDigits: 0 })}`,
    customerPortalUrl(input.token),
    input.document.pineXBranding ? "\nCreated with Pine X Pocket OS" : ""
  ].filter(Boolean).join("\n");
}

export function buildReviewMessage(input: { customerName?: string; businessName: string; reviewLink: string }) {
  return `Hi ${input.customerName || "there"}, thank you for choosing ${input.businessName}. If you were happy with the work, please leave us a quick Google review here: ${input.reviewLink}`;
}

export function mergePaymentSettings(input: {
  existing?: PaymentSettings;
  userId?: string;
  businessId?: string;
  profile: {
    businessName?: string;
    bankingDetails?: string;
    paymentLink?: string;
  };
}): PaymentSettings {
  const now = new Date().toISOString();
  return {
    id: input.existing?.id ?? `payment-settings-${input.businessId ?? "local"}`,
    userId: input.existing?.userId ?? input.userId,
    businessId: input.existing?.businessId ?? input.businessId,
    bankName: input.existing?.bankName ?? "",
    accountName: input.existing?.accountName ?? input.profile.businessName ?? "",
    accountNumber: input.existing?.accountNumber ?? "",
    branchCode: input.existing?.branchCode ?? "",
    paymentLink: input.existing?.paymentLink ?? input.profile.paymentLink ?? "",
    paymentReferenceInstructions: input.existing?.paymentReferenceInstructions ?? input.profile.bankingDetails ?? "Use your invoice number as payment reference.",
    createdAt: input.existing?.createdAt ?? now,
    updatedAt: input.existing?.updatedAt ?? now
  };
}

export function safePaymentSummary(settings?: PaymentSettings) {
  if (!settings) return "Payment details not set yet.";
  const rows = [
    settings.bankName ? `Bank: ${settings.bankName}` : "",
    settings.accountName ? `Account name: ${settings.accountName}` : "",
    settings.accountNumber ? `Account number: ${settings.accountNumber}` : "",
    settings.branchCode ? `Branch code: ${settings.branchCode}` : "",
    settings.paymentReferenceInstructions ? `Reference: ${settings.paymentReferenceInstructions}` : ""
  ].filter(Boolean);
  return rows.length ? rows.join("\n") : "Payment details not set yet.";
}
