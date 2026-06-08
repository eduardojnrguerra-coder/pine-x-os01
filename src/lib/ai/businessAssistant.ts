import { callAIProvider } from "@/src/lib/ai/api";
import { getSmartActionCards } from "@/src/lib/automations";
import { buildPrivateBusinessContext } from "@/src/lib/ai/contextBuilder";
import { getBusinessAIProvider, aiConfig } from "@/src/lib/ai/providers";
import { getAIStatus, setAIStatus } from "@/src/lib/ai/status";
import { AppState } from "@/src/types";
import { AutomationTemplate } from "@/src/types/automations";
import { AIChatMessage, MessageTone, ScreenContext } from "@/src/types/ai";
import { EmailMessage } from "@/src/types/email";

export function getBusinessAIContext(state: AppState, automations: AutomationTemplate[], query = "", screenContext?: ScreenContext) {
  const scopedContext = buildPrivateBusinessContext({
    state,
    userId: state.currentUser.id,
    businessId: state.businessId,
    query,
    screenContext
  });
  const scan = getSmartActionCards(state, automations);
  return { state, smartActions: scan.cards, context: scopedContext };
}

export async function chatWithAssistant(input: {
  state: AppState;
  message: string;
  history: AIChatMessage[];
  screenContext?: ScreenContext;
}) {
  const context = buildPrivateBusinessContext({
    state: input.state,
    userId: input.state.currentUser.id,
    businessId: input.state.businessId,
    query: input.message,
    screenContext: input.screenContext
  });
  const messages = input.history
    .filter((message) => message.userId === input.state.currentUser.id)
    .slice(-8)
    .map((message) => ({ role: message.role, content: message.content }))
    .concat({ role: "user", content: input.message });

  const response = await callAIProvider({
    userId: input.state.currentUser.id,
    businessId: input.state.businessId,
    messages,
    context,
    taskType: "chat",
    screenContext: input.screenContext
  });
  setAIStatus({
    lastContextUsed: response.contextUsed,
    contextCounts: {
      jobs: context.currentBusinessData.todaysJobs.length + context.currentBusinessData.overdueJobs.length + context.currentBusinessData.completedJobsNotInvoiced.length,
      customers: context.currentBusinessData.recentCustomers.length,
      invoices: context.currentBusinessData.unpaidInvoices.length
    }
  });
  return response;
}

export async function summariseToday(state: AppState, automations: AutomationTemplate[]) {
  return getBusinessAIProvider().summariseToday(getBusinessAIContext(state, automations, "today"));
}

export async function suggestNextActions(state: AppState, automations: AutomationTemplate[]) {
  return getBusinessAIProvider().suggestNextActions(getBusinessAIContext(state, automations, "next actions"));
}

export async function writeCustomerMessage(state: AppState, automations: AutomationTemplate[], tone: MessageTone, roughText?: string) {
  return getBusinessAIProvider().writeCustomerMessage({ ...getBusinessAIContext(state, automations, roughText ?? tone), tone, roughText });
}

export async function extractJobFromText(text: string) {
  return getBusinessAIProvider().extractJobFromText({ text });
}

export async function extractJobFromEmail(message: EmailMessage) {
  return getBusinessAIProvider().extractJobFromEmail({ message });
}

export async function analyseBusinessHealth(state: AppState, automations: AutomationTemplate[]) {
  return getBusinessAIProvider().analyseBusinessHealth(getBusinessAIContext(state, automations, "business health"));
}

export function getAIModeLabel() {
  const status = getAIStatus();
  if (aiConfig.provider === "gateway" && status.available) return "Pine X AI connected";
  if (aiConfig.provider === "gateway" && status.fallbackUsed) return "AI unavailable";
  if (aiConfig.provider === "direct-ollama-dev" && status.available) return "Direct Ollama dev mode";
  return "Demo AI mode";
}

export function getContextIndicator(state: AppState, query: string) {
  const context = buildPrivateBusinessContext({
    state,
    userId: state.currentUser.id,
    businessId: state.businessId,
    query
  });
  return context.contextLabels.length ? `Using: ${context.contextLabels.join(", ")}` : "Using demo context";
}
