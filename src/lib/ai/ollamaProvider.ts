import { buildPrivateChatPrompt, businessContextPrompt, messagePrompt } from "@/src/lib/ai/prompts";
import { mockAIProvider, simpleExtractJob } from "@/src/lib/ai/mockProvider";
import { setAIStatus } from "@/src/lib/ai/status";
import { AIChatResponse, BusinessAIConfig, BusinessAIProvider, MessageTone } from "@/src/types/ai";
import { ImportKind } from "@/src/types/imports";
import { EmailMessage } from "@/src/types/email";

async function askOllama(prompt: string, config: BusinessAIConfig, timeoutMs = 10000) {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${config.ollamaBaseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.ollamaModel,
        prompt,
        stream: false,
        format: "json"
      }),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Ollama failed with ${response.status}`);
    const data = (await response.json()) as { response?: string };
    setAIStatus({
      provider: "ollama",
      available: true,
      modeLabel: "Ollama connected",
      baseUrl: config.ollamaBaseUrl,
      model: config.ollamaModel,
      reachable: true,
      modelAvailable: true,
      generateWorks: true,
      lastRequestTimeMs: Date.now() - startedAt,
      fallbackUsed: false,
      lastError: undefined
    });
    return data.response ?? "";
  } finally {
    clearTimeout(timeout);
  }
}

function parseChatResponse(raw: string, fallback: AIChatResponse): AIChatResponse {
  try {
    const parsed = JSON.parse(raw) as Partial<AIChatResponse>;
    return {
      answer: parsed.answer ?? fallback.answer,
      confidence: parsed.confidence ?? fallback.confidence,
      contextUsed: Array.isArray(parsed.contextUsed) ? parsed.contextUsed : fallback.contextUsed,
      suggestedActions: Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : fallback.suggestedActions
    };
  } catch {
    return fallback;
  }
}

export function createOllamaProvider(config: BusinessAIConfig): BusinessAIProvider {
  async function fallback<T>(run: () => Promise<T>, recover: () => Promise<T>) {
    try {
      return await run();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ollama unavailable";
      console.warn("Ollama unavailable, using demo mode");
      setAIStatus({
        provider: "ollama",
        available: false,
        modeLabel: "Ollama unavailable. Using demo AI.",
        baseUrl: config.ollamaBaseUrl,
        model: config.ollamaModel,
        reachable: false,
        modelAvailable: false,
        generateWorks: false,
        fallbackUsed: true,
        lastError: message
      });
      return recover();
    }
  }

  return {
    chat(input) {
      return fallback(async () => {
        const fallbackResponse = await mockAIProvider.chat(input);
        const raw = await askOllama(buildPrivateChatPrompt(input), config);
        const response = parseChatResponse(raw, fallbackResponse);
        setAIStatus({ lastContextUsed: response.contextUsed });
        return response;
      }, () => mockAIProvider.chat(input));
    },
    summariseToday(input) {
      return fallback(async () => {
        const raw = await askOllama(`${businessContextPrompt(input)}\nReturn JSON with text and nextRecommendedAction.`, config);
        const parsed = JSON.parse(raw) as { text?: string; nextRecommendedAction?: string };
        const mock = await mockAIProvider.summariseToday(input);
        return { ...mock, text: parsed.text ?? mock.text, nextRecommendedAction: parsed.nextRecommendedAction ?? mock.nextRecommendedAction };
      }, () => mockAIProvider.summariseToday(input));
    },
    suggestNextActions(input) {
      return mockAIProvider.suggestNextActions(input);
    },
    writeCustomerMessage(input) {
      return fallback(async () => askOllama(messagePrompt(input.tone as MessageTone, input.roughText), config), () => mockAIProvider.writeCustomerMessage(input));
    },
    draftPaymentReminder(input) {
      return fallback(async () => askOllama(messagePrompt("payment_reminder"), config), () => mockAIProvider.draftPaymentReminder(input));
    },
    draftQuoteFollowUp(input) {
      return fallback(async () => askOllama(messagePrompt("quote_follow_up"), config), () => mockAIProvider.draftQuoteFollowUp(input));
    },
    extractJobFromText(input) {
      return fallback(async () => {
        const raw = await askOllama(`Extract a job as JSON with customerName, phone, title, dateTime, notes:\n${input.text}`, config);
        return { ...simpleExtractJob(input.text), ...JSON.parse(raw) };
      }, () => mockAIProvider.extractJobFromText(input));
    },
    extractJobFromEmail(input: { message: EmailMessage }) {
      return mockAIProvider.extractJobFromEmail(input);
    },
    classifyImportContent(input) {
      return fallback(async () => {
        const raw = await askOllama(`Classify this import as JSON only: {"kind":"clients|jobs|invoices|remember|mixed"}. Text:\n${input.text.slice(0, 2000)}`, config);
        const parsed = JSON.parse(raw) as { kind?: ImportKind };
        return parsed.kind ?? mockAIProvider.classifyImportContent(input);
      }, () => mockAIProvider.classifyImportContent(input));
    },
    suggestImportColumnMapping(input) {
      return fallback(async () => {
        const raw = await askOllama(`Map these columns to safe app fields. Return JSON object only. Columns: ${input.columns.join(", ")}`, config);
        const parsed = JSON.parse(raw) as Record<string, string>;
        return Object.keys(parsed).length ? parsed : mockAIProvider.suggestImportColumnMapping(input);
      }, () => mockAIProvider.suggestImportColumnMapping(input));
    },
    analyseBusinessHealth(input) {
      return fallback(async () => askOllama(`${businessContextPrompt(input)}\nGive a short business health analysis.`, config), () => mockAIProvider.analyseBusinessHealth(input));
    },
    answerFromKnowledge(input) {
      return fallback(async () => {
        const fallbackResponse = await mockAIProvider.answerFromKnowledge(input);
        const raw = await askOllama(buildPrivateChatPrompt(input), config);
        return parseChatResponse(raw, fallbackResponse);
      }, () => mockAIProvider.answerFromKnowledge(input));
    }
  };
}
