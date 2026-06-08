import { mockAIProvider, simpleExtractJob } from "@/src/lib/ai/mockProvider";
import { setAIStatus } from "@/src/lib/ai/status";
import { AIChatProviderInput, AIChatResponse, BusinessAIConfig, BusinessAIInput, BusinessAIProvider, MessageTone } from "@/src/types/ai";
import { EmailMessage } from "@/src/types/email";
import { ImportKind } from "@/src/types/imports";

type GatewayAIResponse = {
  ok?: boolean;
  answer?: string;
  response?: string;
  confidence?: AIChatResponse["confidence"] | number;
  intent?: string;
  contextUsed?: string[];
  suggestedActions?: AIChatResponse["suggestedActions"];
  fallbackUsed?: boolean;
  error?: string;
  message?: string;
  responseTimeMs?: number;
};

function stripThinking(text: string) {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/```(?:json)?|```/gi, "").trim();
}

function safeError(error: unknown) {
  if (error instanceof Error) {
    if (error.name === "AbortError") return "Pine X AI timed out.";
    return error.message || "Pine X AI is unavailable.";
  }
  return "Pine X AI is unavailable.";
}

function compactContext(input: AIChatProviderInput | BusinessAIInput) {
  const context = input.context;
  if (!context) return undefined;
  return {
    userId: context.userId,
    businessId: context.businessId,
    businessProfile: context.businessProfile,
    userStyle: {
      preferredTone: context.userProfile.preferredTone,
      languagePreference: context.userProfile.languagePreference,
      commonCustomerMessageStyle: context.businessProfile.commonCustomerMessageStyle,
      whatsappTone: context.businessProfile.whatsappTone
    },
    counts: {
      todaysJobs: context.currentBusinessData.todaysJobs.length,
      overdueJobs: context.currentBusinessData.overdueJobs.length,
      completedJobsNotInvoiced: context.currentBusinessData.completedJobsNotInvoiced.length,
      unpaidInvoices: context.currentBusinessData.unpaidInvoices.length,
      quotesWaitingForFollowUp: context.currentBusinessData.quotesWaitingForFollowUp.length,
      recentCustomers: context.currentBusinessData.recentCustomers.length,
      assets: context.currentBusinessData.assets.length,
      rememberItems: context.currentBusinessData.rememberItems.length
    },
    currentWork: {
      todaysJobs: context.currentBusinessData.todaysJobs.slice(0, 5).map((job) => ({
        id: job.id,
        title: job.title,
        customerName: job.customerName,
        status: job.status,
        dueDate: job.dueDate
      })),
      overdueJobs: context.currentBusinessData.overdueJobs.slice(0, 5).map((job) => ({
        id: job.id,
        title: job.title,
        customerName: job.customerName,
        status: job.status,
        dueDate: job.dueDate
      })),
      completedJobsNotInvoiced: context.currentBusinessData.completedJobsNotInvoiced.slice(0, 5).map((job) => ({
        id: job.id,
        title: job.title,
        customerName: job.customerName,
        status: job.status
      })),
      unpaidInvoices: context.currentBusinessData.unpaidInvoices.slice(0, 5).map((invoice) => ({
        id: invoice.id,
        customerName: "customerName" in invoice ? invoice.customerName : undefined,
        total: invoice.total,
        status: invoice.status
      })),
      quotesWaitingForFollowUp: context.currentBusinessData.quotesWaitingForFollowUp.slice(0, 5).map((quote) => ({
        id: quote.id,
        customerName: "customerName" in quote ? quote.customerName : undefined,
        total: quote.total,
        status: quote.status
      }))
    },
    selectedContext: context.selectedContext
      ? {
          job: context.selectedContext.job
            ? {
                id: context.selectedContext.job.id,
                title: context.selectedContext.job.title,
                customerName: context.selectedContext.job.customerName,
                status: context.selectedContext.job.status,
                latestUpdate: context.selectedContext.job.latestUpdate
              }
            : undefined,
          customer: context.selectedContext.customer
            ? {
                id: context.selectedContext.customer.id,
                name: context.selectedContext.customer.name
              }
            : undefined,
          invoice: context.selectedContext.invoice
            ? {
                id: context.selectedContext.invoice.id,
                total: context.selectedContext.invoice.total,
                status: context.selectedContext.invoice.status
              }
            : undefined
        }
      : undefined,
    contextLabels: context.contextLabels
  };
}

function updateGatewayStatus(config: BusinessAIConfig, patch: Partial<GatewayAIResponse> & { ok: boolean; responseTimeMs?: number; error?: string }) {
  setAIStatus({
    provider: "gateway",
    available: patch.ok,
    modeLabel: patch.ok ? "Pine X AI connected" : "AI unavailable",
    gatewayUrl: config.gatewayUrl,
    baseUrl: undefined,
    model: config.ollamaModel,
    reachable: patch.ok,
    gatewayReachable: patch.ok,
    ollamaReachable: patch.ok,
    modelAvailable: patch.ok,
    generateWorks: patch.ok,
    lastRequestTimeMs: patch.responseTimeMs,
    fallbackUsed: patch.fallbackUsed ?? !patch.ok,
    lastError: patch.ok ? undefined : patch.error
  });
}

async function postGateway<T>(config: BusinessAIConfig, path: "/ai/chat" | "/ai/test", body: Record<string, unknown>, timeoutMs = 25000): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const url = `${config.gatewayUrl.replace(/\/$/, "")}${path}`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const data = (await response.json().catch(() => ({}))) as T & { error?: string; message?: string };
    if (!response.ok) throw new Error(data.message ?? data.error ?? `Pine X AI returned ${response.status}.`);
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

function parseChatResponse(data: GatewayAIResponse, fallback: AIChatResponse): AIChatResponse {
  const confidence: AIChatResponse["confidence"] =
    typeof data.confidence === "number"
      ? data.confidence >= 0.75 ? "high" : data.confidence >= 0.45 ? "medium" : "low"
      : data.confidence ?? fallback.confidence;
  return {
    answer: stripThinking(data.answer ?? data.response ?? fallback.answer),
    confidence,
    contextUsed: Array.isArray(data.contextUsed) ? data.contextUsed : fallback.contextUsed,
    suggestedActions: Array.isArray(data.suggestedActions) ? data.suggestedActions : fallback.suggestedActions
  };
}

function latestMessage(input: AIChatProviderInput) {
  return input.messages[input.messages.length - 1]?.content ?? "";
}

export function createGatewayProvider(config: BusinessAIConfig): BusinessAIProvider {
  async function gatewayChat(input: AIChatProviderInput, intent?: string) {
    const startedAt = Date.now();
    const fallback = await mockAIProvider.chat(input);
    try {
      const data = await postGateway<GatewayAIResponse>(config, "/ai/chat", {
        userId: input.userId,
        businessId: input.businessId,
        screen: "assistant",
        message: latestMessage(input),
        requestedAction: intent ?? null,
        taskType: input.taskType,
        intent,
        messages: input.messages.slice(-6),
        localContext: compactContext(input)
      });
      const response = parseChatResponse(data, fallback);
      updateGatewayStatus(config, { ok: true, responseTimeMs: Date.now() - startedAt, fallbackUsed: Boolean(data.fallbackUsed) });
      setAIStatus({ lastContextUsed: response.contextUsed });
      return response;
    } catch (error) {
      const message = safeError(error);
      updateGatewayStatus(config, { ok: false, responseTimeMs: Date.now() - startedAt, error: message, fallbackUsed: true });
      return {
        ...fallback,
        answer: `AI unavailable. ${fallback.answer}`,
        confidence: fallback.confidence === "high" ? "medium" : fallback.confidence
      };
    }
  }

  async function gatewayText(input: BusinessAIInput, prompt: string, recover: () => Promise<string>) {
    const startedAt = Date.now();
    try {
      const data = await postGateway<GatewayAIResponse>(config, "/ai/chat", {
        userId: input.context?.userId,
        businessId: input.context?.businessId,
        screen: "assistant",
        message: prompt,
        requestedAction: prompt,
        taskType: "draft_message",
        intent: prompt,
        messages: [{ role: "user", content: prompt }],
        localContext: compactContext(input)
      });
      updateGatewayStatus(config, { ok: true, responseTimeMs: Date.now() - startedAt, fallbackUsed: Boolean(data.fallbackUsed) });
      return stripThinking(data.answer ?? data.response ?? "");
    } catch (error) {
      updateGatewayStatus(config, { ok: false, responseTimeMs: Date.now() - startedAt, error: safeError(error), fallbackUsed: true });
      return recover();
    }
  }

  return {
    chat(input) {
      return gatewayChat(input);
    },
    async summariseToday(input) {
      const mock = await mockAIProvider.summariseToday(input);
      const text = await gatewayText(input, "Summarise today and recommend the next action. Keep it short.", async () => mock.text);
      return { ...mock, text: text || mock.text };
    },
    suggestNextActions(input) {
      return mockAIProvider.suggestNextActions(input);
    },
    writeCustomerMessage(input) {
      return gatewayText(input, `Draft a ${input.tone} customer message. Rough text: ${input.roughText ?? "none"}`, () => mockAIProvider.writeCustomerMessage(input));
    },
    draftPaymentReminder(input) {
      return gatewayText(input, "Draft a polite short payment reminder.", () => mockAIProvider.draftPaymentReminder(input));
    },
    draftQuoteFollowUp(input) {
      return gatewayText(input, "Draft a short quote follow-up message.", () => mockAIProvider.draftQuoteFollowUp(input));
    },
    async extractJobFromText(input) {
      const startedAt = Date.now();
      try {
        const data = await postGateway<GatewayAIResponse>(config, "/ai/chat", {
          screen: "assistant",
          message: input.text.slice(0, 2000),
          requestedAction: "create_job_from_text",
          taskType: "extract_job",
          intent: "Extract a job as JSON with customerName, phone, title, dateTime, notes. Do not include ID numbers.",
          messages: [{ role: "user", content: input.text.slice(0, 2000) }]
        });
        updateGatewayStatus(config, { ok: true, responseTimeMs: Date.now() - startedAt, fallbackUsed: Boolean(data.fallbackUsed) });
        const parsed = JSON.parse(stripThinking(data.answer ?? data.response ?? "{}")) as Partial<ReturnType<typeof simpleExtractJob>>;
        return { ...simpleExtractJob(input.text), ...parsed };
      } catch (error) {
        updateGatewayStatus(config, { ok: false, responseTimeMs: Date.now() - startedAt, error: safeError(error), fallbackUsed: true });
        return mockAIProvider.extractJobFromText(input);
      }
    },
    extractJobFromEmail(input: { message: EmailMessage }) {
      return mockAIProvider.extractJobFromEmail(input);
    },
    async classifyImportContent(input) {
      const startedAt = Date.now();
      try {
        const data = await postGateway<GatewayAIResponse>(config, "/ai/chat", {
          screen: "import",
          message: input.text.slice(0, 2000),
          requestedAction: "classify_import",
          taskType: "chat",
          intent: "Classify import content as clients, jobs, invoices, remember, or mixed. Return only the kind.",
          messages: [{ role: "user", content: input.text.slice(0, 2000) }]
        });
        updateGatewayStatus(config, { ok: true, responseTimeMs: Date.now() - startedAt, fallbackUsed: Boolean(data.fallbackUsed) });
        const kind = stripThinking(data.answer ?? data.response ?? "").toLowerCase().match(/clients|jobs|invoices|remember|mixed/)?.[0] as ImportKind | undefined;
        return kind ?? mockAIProvider.classifyImportContent(input);
      } catch (error) {
        updateGatewayStatus(config, { ok: false, responseTimeMs: Date.now() - startedAt, error: safeError(error), fallbackUsed: true });
        return mockAIProvider.classifyImportContent(input);
      }
    },
    suggestImportColumnMapping(input) {
      return mockAIProvider.suggestImportColumnMapping(input);
    },
    analyseBusinessHealth(input) {
      return gatewayText(input, "Give a short business health analysis with practical next steps.", () => mockAIProvider.analyseBusinessHealth(input));
    },
    answerFromKnowledge(input) {
      return gatewayChat(input, "knowledge");
    }
  };
}
