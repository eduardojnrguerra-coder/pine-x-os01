import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, KeyboardAvoidingView, Linking, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { chatWithAssistant, getAIModeLabel, getContextIndicator } from "@/src/lib/ai/businessAssistant";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { getPlanLimit } from "@/src/lib/billing/usageLimits";
import { canUseAI } from "@/src/lib/billing/usageLimits";
import { hasEntitlement } from "@/src/lib/billing/entitlements";
import { getUsage } from "@/src/lib/billing/usageTracker";
import { getSmartActionCards } from "@/src/lib/automations";
import { automationSuggestionCopy, looksLikeCustomAutomationRequest, requestTitleFromMessage } from "@/src/lib/customAutomationRequests";
import { findHelpArticleForQuestion, helpArticleToPlainText } from "@/src/lib/help/helpArticles";
import { dedupeMessagesById } from "@/src/lib/ai/messageIds";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { AIChatMessage, AIMemoryType, ExtractedTextJob, SuggestedAIAction } from "@/src/types/ai";
import { RememberDraft } from "@/src/types/remember";

const promptChips = [
  "What needs attention today?",
  "Who owes me money?",
  "Create a job from this text",
  "Write a payment reminder",
  "Follow up old quotes",
  "Help me set up Pocket OS",
  "Import my clients",
  "Summarise today",
  "What should I do next?"
];

function dueDateFromText(value?: string) {
  const normalized = value?.toLowerCase().replace("tomorow", "tomorrow") ?? "";
  const date = new Date();
  if (normalized.includes("tomorrow")) date.setDate(date.getDate() + 1);
  const timeMatch = normalized.match(/\b(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
  if (timeMatch) {
    let hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2] ?? "0");
    const suffix = timeMatch[3];
    if (suffix === "pm" && hours < 12) hours += 12;
    if (suffix === "am" && hours === 12) hours = 0;
    if (normalized.includes("afternoon") && hours < 12) hours += 12;
    date.setHours(hours, minutes, 0, 0);
  }
  return date.toISOString();
}

function looksLikeJobText(value: string) {
  const text = value.toLowerCase();
  const hasWork = /\b(job|repair|replace|replacement|service|install|installation|check|diagnostic|diagnostics|leak|geyser|clean|paint|fault|brake|battery)\b/.test(text);
  const hasWhen = /\b(today|tomorrow|morning|afternoon|evening|\d{1,2}(:\d{2})?\s*(am|pm)?|next week)\b/.test(text);
  return hasWork && (hasWhen || /\bi have\b|\bgot\b|\bbook\b/.test(text));
}

function cleanCustomerName(value: string) {
  return value.replace(/['’]s$/i, "").replace(/s$/i, "").trim();
}

function extractJobDraftFromText(value: string): ExtractedTextJob {
  const text = value.trim();
  const customerMatch = text.match(/\bat\s+([A-Za-z][A-Za-z'’]*)\s+(?:house|home|place|site)\b/i) ?? text.match(/\bfor\s+([A-Za-z][A-Za-z'’]*)\b/i);
  const customerName = customerMatch ? cleanCustomerName(customerMatch[1]) : "New customer";
  const phoneMatch = text.match(/(\+?\d[\d\s-]{6,}\d)/);
  const datePhrase = [
    text.match(/\btomorrow(?:\s+(?:morning|afternoon|evening))?(?:\s+at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)?/i)?.[0],
    text.match(/\btoday(?:\s+(?:morning|afternoon|evening))?(?:\s+at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)?/i)?.[0],
    text.match(/\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?/i)?.[0]
  ].filter(Boolean).join(" ");
  let title = text
    .replace(/^i\s+(have|got)\s+(a|an)?\s*/i, "")
    .replace(/\b(today|tomorrow|morning|afternoon|evening)\b.*$/i, "")
    .replace(/\bat\s+\d{1,2}(?::\d{2})?\s*(am|pm)?\b.*$/i, "")
    .replace(/\bat\s+[A-Za-z][A-Za-z'’]*\s+(house|home|place|site)\b.*$/i, "")
    .trim();
  if (!title || title.length < 3) title = "New job";
  return {
    customerName,
    customerPhone: phoneMatch?.[0]?.replace(/\s+/g, " "),
    title,
    jobTitle: title,
    requestedWork: title,
    dateTime: datePhrase || text,
    preferredDate: datePhrase || text,
    address: customerMatch ? `${cleanCustomerName(customerMatch[1])}'s ${customerMatch[2] ?? "site"}` : "",
    notes: text
  };
}

function isExtractedJob(payload: Record<string, unknown> | undefined): payload is ExtractedTextJob {
  return Boolean(payload && typeof payload.customerName === "string" && (typeof payload.title === "string" || typeof payload.jobTitle === "string"));
}

function fieldValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function memoryType(value: unknown): AIMemoryType {
  return value === "pricing_guidance" || value === "tone_preference" ? value : "business_fact";
}

function isRememberDraft(payload: Record<string, unknown> | undefined): payload is RememberDraft {
  return Boolean(payload && typeof payload.title === "string" && typeof payload.description === "string" && typeof payload.type === "string");
}

function integrationRequestFromText(value: string) {
  const lower = value.toLowerCase();
  const provider = ["xero", "zoho", "sage", "quickbooks", "whatsapp", "google calendar", "google business", "payfast", "yoco", "n8n", "zapier", "webhook"].find((item) => lower.includes(item));
  if (!provider) return undefined;
  if (!/\b(connect|sync|integrate|integration|automatically|automation|webhook|remind)\b/.test(lower)) return undefined;
  const label = provider.split(" ").map((part) => part.slice(0, 1).toUpperCase() + part.slice(1)).join(" ");
  return {
    provider: label,
    answer: provider === "whatsapp"
      ? "Pocket OS can help prepare WhatsApp reminders. Fully automated WhatsApp sending may require a business integration setup."
      : `${label} sync is a future integration. You can request it from Pine X Systems as a custom integration.`
  };
}

type FooterProps = {
  loading: boolean;
  errorMessage: string;
  lastPrompt: string;
  pendingJob: ExtractedTextJob | null;
  createdJobId: string;
  draftPreview: string;
  onRetry: () => void;
  onCreateJob: (job: ExtractedTextJob) => void;
  onCancelJob: () => void;
  onViewJob: (jobId: string) => void;
  onSaveDraft: () => void;
};

export default function Assistant() {
  const { state, addCustomer, addJob, updateJob, addAIChatMessage, addAIMemory, addRememberItem, incrementUsage, saveBetaFeedback } = useApp();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<AIChatMessage>>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");
  const [pendingJob, setPendingJob] = useState<ExtractedTextJob | null>(null);
  const [createdJobId, setCreatedJobId] = useState("");
  const [draftPreview, setDraftPreview] = useState("");
  const messages = useMemo(
    () => dedupeMessagesById((state.aiChatMessages ?? []).filter((message) => message.userId === state.currentUser.id)),
    [state.aiChatMessages, state.currentUser.id]
  );
  const contextIndicator = getContextIndicator(state, input || lastPrompt || "today");
  const usage = getUsage(state);
  const aiLimit = getPlanLimit(state.currentPlan, "aiMessages");
  const hasProAutomation = hasEntitlement(state, "canUseAdvancedAutomations");
  const keyboardOffset = Platform.OS === "ios" ? 86 : 0;

  useEffect(() => {
    trackEvent("assistant_opened", { screen: "assistant" }).catch(() => undefined);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(timer);
  }, [messages.length, loading, pendingJob, createdJobId, draftPreview, errorMessage]);

  function startLocalAnswer(trimmed: string) {
    setInput("");
    setErrorMessage("");
    setPendingJob(null);
    setCreatedJobId("");
    setDraftPreview("");
    setLastPrompt(trimmed);
    trackEvent("assistant_message_sent", { screen: "assistant", entityType: "assistant", status: "local_intent" }).catch(() => undefined);
    addAIChatMessage({ role: "user", content: trimmed });
  }

  function handleLocalIntent(trimmed: string) {
    const lower = trimmed.toLowerCase();
    const helpArticle = findHelpArticleForQuestion(trimmed);
    if (helpArticle && /\b(how|what|why|help|explain|where|find)\b/.test(lower)) {
      startLocalAnswer(trimmed);
      addAIChatMessage({
        role: "assistant",
        content: helpArticleToPlainText(helpArticle),
        suggestedActions: [{
          id: `action-${Date.now()}`,
          type: "open_help_article",
          label: "Open Full Guide",
          description: helpArticle.shortDescription,
          payload: { articleId: helpArticle.id }
        }]
      });
      return true;
    }

    if (looksLikeJobText(trimmed)) {
      startLocalAnswer(trimmed);
      const draft = extractJobDraftFromText(trimmed);
      setPendingJob(draft);
      addAIChatMessage({
        role: "assistant",
        content: "I pulled the job details out of that message. Check them, then create the job.",
        suggestedActions: [{
          id: `action-${Date.now()}`,
          type: "create_job",
          label: "Create Job",
          description: "Create this job from the extracted details.",
          payload: draft
        }]
      });
      return true;
    }

    if (/\b(who owes|owes me|money waiting|unpaid|overdue invoice|who must pay)\b/.test(lower)) {
      startLocalAnswer(trimmed);
      const documents = state.documents ?? [];
      const unpaidDocuments = documents.filter((document) => document.type !== "Quote" && ["sent", "unpaid", "part_paid", "overdue"].includes(document.status));
      const overdueDocuments = documents.filter((document) => document.type !== "Quote" && document.status === "overdue");
      const completedJobs = state.jobs.filter((job) => job.status === "Completed" && !job.invoiceId && job.paymentStatus !== "Paid");
      const quoteFollowUps = documents.filter((document) => document.type === "Quote" && document.status === "sent");
      const lines = [
        unpaidDocuments.length ? `Unpaid invoices: ${unpaidDocuments.map((document) => `${document.customerName} ${document.number}`).join(", ")}` : "Unpaid invoices: none",
        overdueDocuments.length ? `Overdue invoices: ${overdueDocuments.map((document) => `${document.customerName} ${document.number}`).join(", ")}` : "Overdue invoices: none",
        completedJobs.length ? `Completed jobs not invoiced: ${completedJobs.map((job) => job.customerName || job.title).join(", ")}` : "Completed jobs not invoiced: none",
        quoteFollowUps.length ? `Quotes to follow up: ${quoteFollowUps.map((document) => `${document.customerName} ${document.number}`).join(", ")}` : "Quotes to follow up: none"
      ];
      addAIChatMessage({
        role: "assistant",
        content: lines.join("\n"),
        suggestedActions: [
          completedJobs[0] ? { id: `action-${Date.now()}-invoice`, type: "create_invoice", label: "Create Invoice", description: "Create an invoice for completed work.", payload: { jobId: completedJobs[0].id } } : undefined,
          unpaidDocuments[0] ? { id: `action-${Date.now()}-remind`, type: "send_reminder", label: "Draft Reminder", description: `Draft a payment reminder for ${unpaidDocuments[0].customerName}.`, payload: { invoiceId: unpaidDocuments[0].id } } : undefined,
          unpaidDocuments[0] ? { id: `action-${Date.now()}-view`, type: "view_invoice", label: "View Invoice", description: "Open the first unpaid invoice.", payload: { invoiceId: unpaidDocuments[0].id } } : undefined
        ].filter(Boolean) as SuggestedAIAction[]
      });
      return true;
    }

    if (/\b(what should i do|what needs attention|today|next best|next action|do today)\b/.test(lower)) {
      startLocalAnswer(trimmed);
      const scan = getSmartActionCards(state, state.automations);
      const completedJobs = state.jobs.filter((job) => job.status === "Completed" && !job.invoiceId && job.paymentStatus !== "Paid");
      const todayJobs = state.jobs.filter((job) => {
        const due = new Date(job.dueDate);
        const today = new Date();
        return due.getFullYear() === today.getFullYear() && due.getMonth() === today.getMonth() && due.getDate() === today.getDate();
      });
      const answer = completedJobs.length
        ? `Start here: you have ${completedJobs.length} completed job${completedJobs.length === 1 ? "" : "s"} that need invoices.`
        : scan.unpaidInvoices
          ? `Start here: you have ${scan.unpaidInvoices} unpaid invoice${scan.unpaidInvoices === 1 ? "" : "s"} to follow up.`
          : todayJobs.length
            ? `Start here: you have ${todayJobs.length} job${todayJobs.length === 1 ? "" : "s"} booked for today.`
            : "Start here: add the next job when a customer calls or WhatsApps.";
      addAIChatMessage({
        role: "assistant",
        content: answer,
        suggestedActions: [
          completedJobs[0] ? { id: `action-${Date.now()}-invoice`, type: "create_invoice", label: "Send Invoice", description: "Create an invoice for completed work.", payload: { jobId: completedJobs[0].id } } : undefined,
          scan.unpaidInvoices ? { id: `action-${Date.now()}-remind`, type: "send_reminder", label: "Remind Customer", description: "Draft a short payment reminder." } : undefined,
          todayJobs[0] ? { id: `action-${Date.now()}-job`, type: "view_job", label: "View Job", description: "Open today's first job.", payload: { jobId: todayJobs[0].id } } : undefined,
          !state.jobs.length ? { id: `action-${Date.now()}-new`, type: "create_job", label: "Create Job", description: "Open a blank job draft.", payload: { customerName: "New customer", title: "New job", notes: "Created from assistant." } } : undefined
        ].filter(Boolean) as SuggestedAIAction[]
      });
      return true;
    }

    if (/\b(payment reminder|remind customer|whatsapp reminder|draft reminder|write reminder)\b/.test(lower)) {
      startLocalAnswer(trimmed);
      const draft = `Hi, friendly reminder that payment is still outstanding. Please let me know once payment has been made. Thank you.`;
      setDraftPreview(draft);
      addAIChatMessage({ role: "assistant", content: "Here is a short WhatsApp reminder you can send now.", suggestedActions: [{ id: `action-${Date.now()}`, type: "draft_message", label: "Use Draft", description: draft, payload: { message: draft } }] });
      return true;
    }

    if (/\b(write|draft|make professional|customer message|whatsapp message)\b/.test(lower)) {
      startLocalAnswer(trimmed);
      const draft = `Hi, thanks for your message. I will check this and get back to you shortly with the next step.`;
      setDraftPreview(draft);
      addAIChatMessage({ role: "assistant", content: "I drafted a simple customer message.", suggestedActions: [{ id: `action-${Date.now()}`, type: "draft_message", label: "Use Message", description: draft, payload: { message: draft } }] });
      return true;
    }

    if (/\b(create|draft|make)\b.*\b(quote|invoice)\b/.test(lower)) {
      startLocalAnswer(trimmed);
      const wantsInvoice = lower.includes("invoice");
      addAIChatMessage({
        role: "assistant",
        content: wantsInvoice ? "I can start an invoice draft now." : "I can start a quote draft now.",
        suggestedActions: [{
          id: `action-${Date.now()}`,
          type: wantsInvoice ? "create_invoice" : "add_remember_to_quote",
          label: wantsInvoice ? "Create Invoice" : "Create Quote",
          description: wantsInvoice ? "Open the invoice creator." : "Open the quote creator."
        }]
      });
      return true;
    }

    if (/\b(reminder|task)\b/.test(lower)) {
      startLocalAnswer(trimmed);
      addAIChatMessage({
        role: "assistant",
        content: "I can save this as a local reminder note for now.",
        suggestedActions: [{
          id: `action-${Date.now()}`,
          type: "save_memory",
          label: "Save Reminder",
          description: trimmed,
          payload: { type: "recurring_task", content: trimmed }
        }]
      });
      return true;
    }

    return false;
  }

  async function sendMessage(text = input) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const integrationRequest = integrationRequestFromText(trimmed);
    if (integrationRequest) {
      setInput("");
      setErrorMessage("");
      setPendingJob(null);
      setCreatedJobId("");
      setDraftPreview("");
      setLastPrompt(trimmed);
      addAIChatMessage({ role: "user", content: trimmed });
      addAIChatMessage({
        role: "assistant",
        content: integrationRequest.answer,
        suggestedActions: [{
          id: `action-${Date.now()}`,
          type: "request_custom_automation",
          label: `Request ${integrationRequest.provider} Integration`,
          description: "Open the Pine X Systems quick automation request form with this integration request prefilled.",
          payload: {
            prefill: trimmed,
            locationInApp: "Integrations",
            title: `Request ${integrationRequest.provider} Integration`
          }
        }]
      });
      return;
    }
    if (looksLikeCustomAutomationRequest(trimmed)) {
      setInput("");
      setErrorMessage("");
      setPendingJob(null);
      setCreatedJobId("");
      setDraftPreview("");
      setLastPrompt(trimmed);
      addAIChatMessage({ role: "user", content: trimmed });
      addAIChatMessage({
        role: "assistant",
        content: hasProAutomation
          ? `${automationSuggestionCopy(trimmed)} If this needs custom backend setup, Pine X Systems can quote it.`
          : "Advanced automation suggestions are a Pro feature. You can also request this as a custom Pine X Systems automation from R2,500 once-off.",
        suggestedActions: [
          !hasProAutomation ? {
            id: `action-${Date.now()}-upgrade`,
            type: "open_plan_billing",
            label: "Upgrade to Pro",
            description: "Open Plan & Billing to unlock Pro automation features."
          } : undefined,
          {
            id: `action-${Date.now()}-request`,
            type: "request_custom_automation",
            label: "Request Quick Automation",
            description: "Open the Pine X Systems quick automation request form with this workflow prefilled.",
            payload: {
              prefill: trimmed,
              locationInApp: "AI Assistant",
              title: requestTitleFromMessage(trimmed)
            }
          }
        ].filter(Boolean) as SuggestedAIAction[]
      });
      return;
    }
    if (handleLocalIntent(trimmed)) return;
    const aiAllowed = canUseAI(state, trimmed.toLowerCase().includes("create a job") ? "ai_job_creation" : "assistant");
    if (!aiAllowed.allowed) {
      setInput("");
      setLastPrompt(trimmed);
      addAIChatMessage({ role: "user", content: trimmed });
      addAIChatMessage({
        role: "assistant",
        content: `${aiAllowed.reason} Your data is safe. You can keep using basic Pocket OS features on Free.`,
        suggestedActions: [
          { id: `action-${Date.now()}-upgrade`, type: "open_plan_billing", label: "Upgrade to Pro", description: "Open Plan & Billing." },
          { id: `action-${Date.now()}-automation`, type: "request_custom_automation", label: "Request Quick Automation", description: "Ask Pine X Systems to build this workflow as a custom automation.", payload: { prefill: trimmed, locationInApp: "AI Assistant", title: "Custom AI or automation request" } }
        ]
      });
      return;
    }

    setInput("");
    setErrorMessage("");
    setPendingJob(null);
    setCreatedJobId("");
    setDraftPreview("");
    setLastPrompt(trimmed);
    trackEvent("assistant_message_sent", { screen: "assistant", entityType: "assistant" }).catch(() => undefined);
    addAIChatMessage({ role: "user", content: trimmed });
    setLoading(true);

    try {
      const response = await chatWithAssistant({
        state,
        message: trimmed,
        history: messages,
        screenContext: { screen: "assistant" }
      });
      addAIChatMessage({
        role: "assistant",
        content: response.answer,
        suggestedActions: response.suggestedActions,
        metadata: {
          confidence: response.confidence,
          contextUsed: response.contextUsed
        }
      });
      incrementUsage("aiMessagesUsed");
      if (usage.aiMessagesUsed === 0) {
        Alert.alert("Was this easy to use?", "Your feedback helps shape Pocket OS for first testers.", [
          { text: "Yes", onPress: () => saveBetaFeedback({ type: "other", rating: 5, whatHappened: "First AI action was easy to use.", expected: "Keep this flow simple.", screenName: "Assistant", appVersion: "beta-local", userPlan: state.currentPlan, businessType: state.profile.businessType }) },
          { text: "No", onPress: () => router.push("/settings/beta-feedback" as never) },
          { text: "Give feedback", onPress: () => router.push("/settings/beta-feedback" as never) }
        ]);
      }
    } catch (error) {
      console.warn("Private assistant request failed", error);
      setErrorMessage("The assistant could not answer right now. Demo mode is still available, so try again.");
    } finally {
      setLoading(false);
    }
  }

  function validateJobDraft(job: ExtractedTextJob) {
    const title = fieldValue(job.jobTitle ?? job.title);
    const customerName = fieldValue(job.customerName);
    if (!customerName || customerName === "New customer") return "I need a customer or site name before creating this job.";
    if (!title || title === "New job") return "I need a job title before creating this job.";
    return "";
  }

  function openJob(jobId: string) {
    const job = state.jobs.find((item) => item.id === jobId && item.userId === state.currentUser.id);
    if (!job) {
      Alert.alert("Job not found", "I could not find that job in your business data.");
      return;
    }
    router.push(`/jobs/${job.id}` as never);
  }

  function confirmCreateJob(job: ExtractedTextJob) {
    const validation = validateJobDraft(job);
    if (validation) {
      Alert.alert("Check job details", validation);
      return;
    }
    const phone = fieldValue(job.customerPhone ?? job.phone);
    const title = fieldValue(job.jobTitle ?? job.title);
    const existingCustomer = state.customers.find((customer) =>
      customer.userId === state.currentUser.id &&
      (customer.name.toLowerCase() === job.customerName.toLowerCase() || (phone && customer.phone.replace(/\D/g, "") === phone.replace(/\D/g, "")))
    );
    const customerId = existingCustomer?.id ?? addCustomer({
      name: job.customerName,
      phone,
      whatsapp: phone,
      email: "",
      address: fieldValue(job.address),
      notes: "Created from Pine X Assistant."
    });
    const now = new Date().toISOString();
    const jobId = addJob({
      customerId,
      customerName: job.customerName,
      customerPhone: phone,
      title,
      description: fieldValue(job.requestedWork) || title,
      dueDate: dueDateFromText(job.dateTime ?? job.preferredDate),
      scheduledAt: dueDateFromText(job.dateTime ?? job.preferredDate),
      price: 0,
      status: "New",
      notes: job.notes || "Created from assistant text.",
      latestUpdate: "Created from Pine X Assistant.",
      latestUpdateAt: now,
      latestUpdateBy: "Pine X Assistant",
      activityLog: [{ id: `a-${Date.now()}`, text: "Created from Pine X Assistant", createdAt: now }]
    });
    setPendingJob(null);
    setCreatedJobId(jobId);
    Alert.alert("Job created", `${title} was added.`, [
      { text: "View Job", onPress: () => router.push(`/jobs/${jobId}` as never) },
      { text: "OK", style: "cancel" }
    ]);
  }

  function runAction(action: SuggestedAIAction) {
    trackEvent("assistant_action_clicked", { screen: "assistant", entityType: "assistant", status: action.type }).catch(() => undefined);
    if (action.type === "create_job") {
      if (!isExtractedJob(action.payload)) {
        Alert.alert("Job details missing", "I could not extract enough detail. Open New Job and add it manually.");
        return;
      }
      setPendingJob(action.payload);
      return;
    }
    if (action.type === "view_job" && typeof action.payload?.jobId === "string") {
      openJob(action.payload.jobId);
      return;
    }
    if (action.type === "view_customer" && typeof action.payload?.customerId === "string") {
      const customer = state.customers.find((item) => item.id === action.payload?.customerId && item.userId === state.currentUser.id);
      if (!customer) {
        Alert.alert("Customer not found", "I could not find that customer in your business data.");
        return;
      }
      router.push(`/customers/${customer.id}` as never);
      return;
    }
    if (action.type === "view_invoice" && typeof action.payload?.invoiceId === "string") {
      const document = (state.documents ?? []).find((item) => item.id === action.payload?.invoiceId && item.userId === state.currentUser.id);
      if (!document) {
        Alert.alert("Invoice not found", "I could not find that invoice in your business data.");
        return;
      }
      router.push(`/documents/${document.id}` as never);
      return;
    }
    if (action.type === "create_invoice") {
      const jobId = typeof action.payload?.jobId === "string" ? action.payload.jobId : "";
      if (jobId && !state.jobs.find((job) => job.id === jobId && job.userId === state.currentUser.id)) {
        Alert.alert("Job not found", "I can only create invoices for jobs in your business data.");
        return;
      }
      router.push(`/documents/create?type=invoice${jobId ? `&jobId=${encodeURIComponent(jobId)}` : ""}` as never);
      return;
    }
    if (action.type === "send_reminder") {
      setDraftPreview("Hi, friendly reminder that payment is still outstanding. Please let me know once payment has been made.");
      return;
    }
    if (action.type === "draft_message") {
      setDraftPreview(fieldValue(action.payload?.message) || action.description);
      return;
    }
    if (action.type === "add_job_update") {
      const jobId = fieldValue(action.payload?.jobId);
      const content = fieldValue(action.payload?.content) || action.description;
      const job = state.jobs.find((item) => item.id === jobId && item.userId === state.currentUser.id);
      if (!job) {
        Alert.alert("Job not found", "Open the job first, then ask me to add an update.");
        return;
      }
      const now = new Date().toISOString();
      updateJob(job.id, {
        latestUpdate: content,
        latestUpdateAt: now,
        latestUpdateBy: "Pine X Assistant",
        activityLog: [...(job.activityLog ?? []), { id: `a-${Date.now()}`, text: content, createdAt: now }]
      });
      Alert.alert("Update added", "The job update was saved.");
      return;
    }
    if (action.type === "save_note") {
      const jobId = fieldValue(action.payload?.jobId);
      const content = fieldValue(action.payload?.content) || action.description;
      const job = state.jobs.find((item) => item.id === jobId && item.userId === state.currentUser.id);
      if (job) {
        updateJob(job.id, {
          internalNotes: [...(job.internalNotes ?? []), { id: `n-${Date.now()}`, text: content, createdAt: new Date().toISOString(), createdBy: "Pine X Assistant" }]
        });
        Alert.alert("Note saved", "The assistant note was saved on the job.");
        return;
      }
      addAIMemory({
        type: "business_fact",
        title: action.label,
        content,
        source: "assistant_note",
        importance: 2,
        tags: ["assistant", "note"],
        isActive: true
      });
      Alert.alert("Note saved", "No job was selected, so I saved this to assistant memory.");
      return;
    }
    if (action.type === "add_memory" || action.type === "save_memory") {
      addAIMemory({
        type: memoryType(action.payload?.type),
        title: action.label,
        content: fieldValue(action.payload?.content) || action.description,
        source: "assistant_action",
        importance: 2,
        tags: ["assistant"],
        isActive: true
      });
      Alert.alert("Saved", "This was saved to your local assistant memory.");
      return;
    }
    if (action.type === "save_remember_item") {
      if (!isRememberDraft(action.payload)) {
        Alert.alert("Nothing to save", "I could not extract a Remember Book item from that message.");
        return;
      }
      addRememberItem({ ...action.payload, source: "assistant", tags: action.payload.tags ?? ["assistant"] });
      Alert.alert("Saved", "Saved. You can search for this later.");
      return;
    }
    if (action.type === "open_remember_item") {
      router.push("/remember" as never);
      return;
    }
    if (action.type === "add_remember_to_quote") {
      const rememberItemId = fieldValue(action.payload?.rememberItemId);
      router.push(`/documents/create?type=quote${rememberItemId ? `&rememberItemId=${rememberItemId}` : ""}` as never);
      return;
    }
    if (action.type === "add_remember_to_job") {
      router.push("/jobs/add" as never);
      return;
    }
    if (action.type === "create_supplier") {
      router.push("/remember/add?type=supplier" as never);
      return;
    }
    if (action.type === "open_help_article") {
      const articleId = fieldValue(action.payload?.articleId);
      if (articleId) router.push(`/help/${articleId}` as never);
      return;
    }
    if (action.type === "open_plan_billing") {
      router.push("/settings/subscription" as never);
      return;
    }
    if (action.type === "open_setup_centre") {
      router.push("/settings/setup-centre" as never);
      return;
    }
    if (action.type === "import_clients" || action.type === "import_jobs") {
      router.push("/settings/import-data" as never);
      return;
    }
    if (action.type === "setup_calendar") {
      router.push("/(tabs)/jobs" as never);
      return;
    }
    if (action.type === "setup_automations") {
      router.push("/settings/automation-setup" as never);
      return;
    }
    if (action.type === "request_setup_help") {
      Linking.openURL("mailto:hello@pinexsystems.com?subject=Pocket%20OS%20R999%20setup%20help").catch(() => Alert.alert("Setup help", "Email hello@pinexsystems.com and ask for the R999 setup service."));
      return;
    }
    if (action.type === "request_custom_automation") {
      const prefill = fieldValue(action.payload?.prefill) || fieldValue(action.payload?.content) || action.description;
      const locationInApp = fieldValue(action.payload?.locationInApp) || "AI Assistant";
      router.push(`/settings/custom-automation-request?locationInApp=${encodeURIComponent(locationInApp)}&prefill=${encodeURIComponent(prefill)}` as never);
      return;
    }
    if (action.type === "open_contacts_sync" || action.type === "save_client_to_contacts" || action.type === "import_selected_contacts") {
      router.push("/settings/contacts-sync" as never);
      return;
    }
    if (action.type === "open_calendar_sync" || action.type === "add_job_to_calendar") {
      router.push("/settings/calendar-sync" as never);
      return;
    }
    Alert.alert(action.label, action.description);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView style={styles.keyboardWrap} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={keyboardOffset}>
        <View style={styles.header}>
          <View style={styles.grow}>
            <Text tone="label">Pine X Assistant</Text>
            <Text tone="headline">Pine X Assistant</Text>
            <Text tone="muted">AI messages: {usage.aiMessagesUsed} / {aiLimit === "unlimited" ? "unlimited" : aiLimit + usage.extraAiMessages} this week</Text>
          </View>
          <Badge label={getAIModeLabel()} tone="neutral" />
        </View>

        <FlatList
          ref={listRef}
          testID="assistant.messageList"
          data={messages}
          keyExtractor={(message) => message.id}
          renderItem={({ item }) => <ChatBubble message={item} onAction={runAction} />}
          ListHeaderComponent={
            <ChatHeader
              contextIndicator={contextIndicator}
              showPrompts={!messages.length && !input.trim()}
              onPrompt={sendMessage}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text tone="title">Ask about today, money waiting, jobs, or customer messages.</Text>
              <Text tone="muted">I will answer from your local business data and say what is missing if I cannot see it.</Text>
            </View>
          }
          ListFooterComponent={
            <ChatFooter
              loading={loading}
              errorMessage={errorMessage}
              lastPrompt={lastPrompt}
              pendingJob={pendingJob}
              createdJobId={createdJobId}
              draftPreview={draftPreview}
              onRetry={() => sendMessage(lastPrompt)}
              onCreateJob={confirmCreateJob}
              onCancelJob={() => setPendingJob(null)}
              onViewJob={openJob}
              onSaveDraft={() => {
                addAIMemory({ type: "ai_chat_summary", title: "Draft customer message", content: draftPreview, source: "assistant_draft", importance: 2, tags: ["message"], isActive: true });
                Alert.alert("Saved", "Draft saved to assistant memory.");
              }}
            />
          }
          contentContainerStyle={[styles.listContent, { paddingBottom: spacing.lg }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => listRef.current?.scrollToEnd({ animated: false })}
          showsVerticalScrollIndicator={false}
        />

        <View style={[styles.composerWrap, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
          <View style={styles.composer}>
            <TextInput
              testID="assistant.chatInput"
              value={input}
              placeholder="Ask about jobs, money, or paste a customer message..."
              placeholderTextColor={colors.muted}
              multiline
              maxLength={800}
              onChangeText={setInput}
              style={styles.composerInput}
              returnKeyType="default"
            />
            <View style={styles.composerButtons}>
              <Button title="Send" icon="send-outline" testID="assistant.sendButton" size="normal" onPress={() => sendMessage()} loading={loading} disabled={!input.trim()} style={styles.sendButton} />
              <Button title="Voice later" icon="mic-outline" variant="secondary" size="normal" disabled onPress={() => undefined} style={styles.voiceButton} />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ChatHeader({ contextIndicator, showPrompts, onPrompt }: { contextIndicator: string; showPrompts: boolean; onPrompt: (prompt: string) => void }) {
  return (
    <View style={styles.listHeader}>
      <Card style={styles.privacyCard}>
        <Text tone="title">Only uses your business data.</Text>
        <Text tone="muted">{contextIndicator}</Text>
      </Card>
      {showPrompts ? (
        <View style={styles.promptWrap}>
          {promptChips.map((prompt) => (
            <Pressable key={prompt} testID={`assistant.prompt.${prompt.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} style={styles.promptChip} onPress={() => onPrompt(prompt)}>
              <Text style={styles.promptText}>{prompt}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ChatFooter(props: FooterProps) {
  return (
    <View style={styles.footer}>
      {props.loading ? (
        <View style={[styles.bubble, styles.assistantBubble]}>
          <Text tone="muted">Thinking with your private business context...</Text>
        </View>
      ) : null}
      {props.errorMessage ? (
        <View style={styles.errorBox}>
          <Text>{props.errorMessage}</Text>
          <Button title="Retry" icon="refresh-outline" variant="secondary" size="small" onPress={props.onRetry} disabled={!props.lastPrompt} />
        </View>
      ) : null}
      {props.pendingJob ? (
        <Card testID="assistant.createJobConfirmCard" style={styles.confirmCard}>
          <Text tone="title">Create this job?</Text>
          <InfoRow label="Job" value={fieldValue(props.pendingJob.jobTitle ?? props.pendingJob.title)} />
          <InfoRow label="Where/Customer" value={props.pendingJob.customerName} />
          <InfoRow label="Phone" value={fieldValue(props.pendingJob.customerPhone ?? props.pendingJob.phone) || "Not found"} />
          <InfoRow label="When" value={fieldValue(props.pendingJob.dateTime ?? props.pendingJob.preferredDate ?? props.pendingJob.preferredTime) || "Not set"} />
          <InfoRow label="Notes" value={props.pendingJob.notes || "Created from assistant text."} />
          <Button title="Create Job" icon="briefcase-outline" testID="assistant.confirmCreateJobButton" variant="success" onPress={() => props.onCreateJob(props.pendingJob!)} />
          <Button title="Edit First" icon="create-outline" variant="secondary" onPress={() => router.push("/jobs/add")} />
          <Button title="Cancel" icon="close-outline" variant="ghost" onPress={props.onCancelJob} />
        </Card>
      ) : null}
      {props.createdJobId ? (
        <Card testID="assistant.createdJobCard">
          <Text tone="title">Job created</Text>
          <Text tone="muted">The job is saved locally and will appear on Home and Jobs.</Text>
          <Button title="View Job" icon="eye-outline" testID="assistant.viewCreatedJobButton" onPress={() => props.onViewJob(props.createdJobId)} />
        </Card>
      ) : null}
      {props.draftPreview ? (
        <Card testID="assistant.draftPreviewCard" style={styles.confirmCard}>
          <Text tone="title">Draft message</Text>
          <Text>{props.draftPreview}</Text>
          <Button title="Copy" icon="copy-outline" variant="secondary" onPress={() => Alert.alert("Copy placeholder", "Copy is ready to connect with the device clipboard.")} />
          <Button title="Open WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(props.draftPreview)}`)} />
          <Button title="Save as Note" icon="bookmark-outline" variant="secondary" onPress={props.onSaveDraft} />
        </Card>
      ) : null}
    </View>
  );
}

function ChatBubble({ message, onAction }: { message: AIChatMessage; onAction: (action: SuggestedAIAction) => void }) {
  const isUser = message.role === "user";
  const contextUsed = Array.isArray(message.metadata?.contextUsed) ? message.metadata.contextUsed.join(", ") : "";

  return (
    <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
      <Text style={isUser ? styles.userText : styles.assistantText}>{message.content}</Text>
      {!isUser && contextUsed ? <Text tone="muted">Used: {contextUsed}</Text> : null}
      {!isUser && message.suggestedActions?.length ? (
        <View style={styles.actionButtons}>
          {message.suggestedActions.map((action) => (
            <Button key={action.id} title={action.label} icon={iconForAction(action.type)} variant="secondary" size="small" onPress={() => onAction(action)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text tone="muted">{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function iconForAction(type: SuggestedAIAction["type"]): Parameters<typeof Button>[0]["icon"] {
  if (type === "create_job") return "briefcase-outline";
  if (type === "create_invoice") return "receipt-outline";
  if (type === "send_reminder") return "notifications-outline";
  if (type === "view_job" || type === "view_invoice") return "eye-outline";
  if (type === "view_customer") return "person-outline";
  if (type === "save_note" || type === "add_memory" || type === "save_memory") return "bookmark-outline";
  if (type === "save_remember_item" || type === "open_remember_item") return "bookmark-outline";
  if (type === "add_remember_to_quote") return "document-text-outline";
  if (type === "add_remember_to_job") return "briefcase-outline";
  if (type === "create_supplier") return "business-outline";
  if (type === "open_help_article") return "help-circle-outline";
  if (type === "add_job_update") return "chatbubble-ellipses-outline";
  if (type === "draft_message") return "create-outline";
  if (type === "open_setup_centre") return "list-outline";
  if (type === "import_clients" || type === "import_jobs") return "cloud-upload-outline";
  if (type === "setup_calendar") return "calendar-outline";
  if (type === "setup_automations") return "flash-outline";
  if (type === "request_setup_help") return "mail-outline";
  if (type === "open_contacts_sync" || type === "save_client_to_contacts" || type === "import_selected_contacts") return "people-outline";
  if (type === "open_calendar_sync" || type === "add_job_to_calendar") return "calendar-outline";
  if (type === "request_custom_automation") return "construct-outline";
  return "sparkles-outline";
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  keyboardWrap: {
    flex: 1
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background
  },
  grow: {
    flex: 1
  },
  listContent: {
    flexGrow: 1,
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md
  },
  listHeader: {
    gap: spacing.md
  },
  privacyCard: {
    borderColor: "#DAD8D2"
  },
  promptWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  promptChip: {
    maxWidth: "100%",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface
  },
  promptText: {
    flexShrink: 1,
    color: colors.forest,
    fontSize: 13,
    fontWeight: "800"
  },
  emptyChat: {
    gap: spacing.xs,
    paddingVertical: spacing.md
  },
  footer: {
    gap: spacing.md
  },
  bubble: {
    gap: spacing.sm,
    borderRadius: 8,
    padding: spacing.md
  },
  userBubble: {
    alignSelf: "flex-end",
    maxWidth: "88%",
    backgroundColor: colors.forest
  },
  assistantBubble: {
    alignSelf: "flex-start",
    maxWidth: "92%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  userText: {
    color: colors.surface
  },
  assistantText: {
    color: colors.ink
  },
  actionButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  errorBox: {
    gap: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.red,
    padding: spacing.md,
    backgroundColor: "#FFF7F5"
  },
  confirmCard: {
    borderColor: "#DAD8D2"
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  infoValue: {
    flex: 1,
    color: colors.ink,
    fontWeight: "900",
    textAlign: "right"
  },
  composerWrap: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background
  },
  composer: {
    gap: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    backgroundColor: colors.surface
  },
  composerInput: {
    maxHeight: 112,
    minHeight: 44,
    color: colors.ink,
    fontSize: 16,
    fontWeight: "600",
    textAlignVertical: "top"
  },
  composerButtons: {
    flexDirection: "row",
    gap: spacing.sm
  },
  sendButton: {
    flex: 1
  },
  voiceButton: {
    width: 124
  }
});
