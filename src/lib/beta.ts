import { AppState } from "@/src/types";

export type BetaChecklistItem = {
  id: string;
  label: string;
  done: boolean;
  route: string;
};

export function getBetaChecklistItems(state: AppState): BetaChecklistItem[] {
  return [
    { id: "business_name", label: "Add your business name", done: Boolean(state.profile.businessName?.trim()), route: "/settings/business-details" },
    { id: "first_customer", label: "Add your first customer", done: state.customers.length > 0, route: "/customers/add" },
    { id: "first_job", label: "Create your first job", done: state.jobs.length > 0, route: "/jobs/add" },
    { id: "first_quote", label: "Create your first quote", done: state.documents.some((document) => document.type === "Quote") || state.quotes.length > 0, route: "/documents/create?type=quote" },
    { id: "first_invoice", label: "Create your first invoice", done: state.documents.some((document) => document.type !== "Quote") || state.invoices.length > 0, route: "/documents/create?type=invoice" },
    { id: "whatsapp_share", label: "Share something by WhatsApp", done: state.shareEvents.some((event) => event.channel.toLowerCase().includes("whatsapp")), route: "/settings/public-business-profile" },
    { id: "money_waiting", label: "Check Money Waiting", done: state.documents.length > 0 || state.jobs.some((job) => job.status === "Completed" && job.paymentStatus !== "Paid"), route: "/(tabs)/money" },
    { id: "review_request", label: "Send a review request", done: state.reviewRequests.length > 0, route: "/review-request" },
    { id: "ai_assistant", label: "Try the AI assistant", done: state.aiChatMessages.length > 0, route: "/(tabs)/assistant" },
    { id: "feedback", label: "Submit feedback", done: state.betaFeedback.length > 0, route: "/settings/beta-feedback" }
  ];
}

export function getBetaProgress(state: AppState) {
  const items = getBetaChecklistItems(state);
  const complete = items.filter((item) => item.done).length;
  return {
    items,
    complete,
    total: items.length,
    isComplete: complete === items.length
  };
}
