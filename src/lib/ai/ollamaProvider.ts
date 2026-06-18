import { buildPrivateChatPrompt, businessContextPrompt, messagePrompt } from "@/src/lib/ai/prompts";
import { mockAIProvider, simpleExtractJob } from "@/src/lib/ai/mockProvider";
import { routeOllamaRequest } from "@/src/lib/ai/modelRouter";
import { setAIStatus } from "@/src/lib/ai/status";
import { AIChatResponse, AIModelTaskCategory, BusinessAIConfig, BusinessAIProvider, MessageTone } from "@/src/types/ai";
import { ImportKind } from "@/src/types/imports";
import { EmailMessage } from "@/src/types/email";

async function askOllama(input: {
  prompt: string;
  config: BusinessAIConfig;
  category: AIModelTaskCategory;
  responseFormat?: "json" | "text";
  allowSmartFallback?: boolean;
}) {
  const response = await routeOllamaRequest({
    category: input.category,
    prompt: input.prompt,
    responseFormat: input.responseFormat ?? "json",
    allowSmartFallback: input.allowSmartFallback
  }, input.config);
  setAIStatus({
    provider: "direct-ollama-dev",
    available: true,
    modeLabel: "Direct Ollama dev mode",
    gatewayUrl: input.config.gatewayUrl,
    baseUrl: input.config.ollamaBaseUrl,
    model: response.model,
    fastModel: input.config.fastModel,
    smartModel: input.config.smartModel,
    visionModel: input.config.visionModel,
    selectedModel: response.model,
    selectedTaskCategory: response.category,
    reachable: true,
    gatewayReachable: false,
    ollamaReachable: true,
    modelAvailable: true,
    generateWorks: true,
    lastRequestTimeMs: response.durationMs,
    fallbackUsed: response.fallbackUsed,
    lastError: undefined
  });
  return response.content;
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
      const message = error instanceof Error ? error.message : "Direct Ollama dev mode unavailable";
      console.warn("Direct Ollama dev mode unavailable, using demo AI.");
      setAIStatus({
        provider: "direct-ollama-dev",
        available: false,
        modeLabel: "AI unavailable",
        gatewayUrl: config.gatewayUrl,
        baseUrl: config.ollamaBaseUrl,
        model: config.ollamaModel,
        reachable: false,
        gatewayReachable: false,
        ollamaReachable: false,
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
        const raw = await askOllama({ prompt: buildPrivateChatPrompt(input), config, category: "fast_text", responseFormat: "json" });
        const response = parseChatResponse(raw, fallbackResponse);
        setAIStatus({ lastContextUsed: response.contextUsed });
        return response;
      }, () => mockAIProvider.chat(input));
    },
    summariseToday(input) {
      return fallback(async () => {
        const raw = await askOllama({ prompt: `${businessContextPrompt(input)}\nReturn JSON with text and nextRecommendedAction.`, config, category: "fast_text", responseFormat: "json" });
        const parsed = JSON.parse(raw) as { text?: string; nextRecommendedAction?: string };
        const mock = await mockAIProvider.summariseToday(input);
        return { ...mock, text: parsed.text ?? mock.text, nextRecommendedAction: parsed.nextRecommendedAction ?? mock.nextRecommendedAction };
      }, () => mockAIProvider.summariseToday(input));
    },
    suggestNextActions(input) {
      return mockAIProvider.suggestNextActions(input);
    },
    writeCustomerMessage(input) {
      return fallback(async () => askOllama({ prompt: messagePrompt(input.tone as MessageTone, input.roughText), config, category: "fast_text", responseFormat: "text", allowSmartFallback: false }), () => mockAIProvider.writeCustomerMessage(input));
    },
    draftPaymentReminder(input) {
      return fallback(async () => askOllama({ prompt: messagePrompt("payment_reminder"), config, category: "fast_text", responseFormat: "text", allowSmartFallback: false }), () => mockAIProvider.draftPaymentReminder(input));
    },
    draftQuoteFollowUp(input) {
      return fallback(async () => askOllama({ prompt: messagePrompt("quote_follow_up"), config, category: "fast_text", responseFormat: "text", allowSmartFallback: false }), () => mockAIProvider.draftQuoteFollowUp(input));
    },
    extractJobFromText(input) {
      return fallback(async () => {
        const raw = await askOllama({ prompt: `Extract a job as JSON with customerName, phone, title, dateTime, notes and confidence from 0 to 1:\n${input.text}`, config, category: "structured_extraction", responseFormat: "json" });
        return { ...simpleExtractJob(input.text), ...JSON.parse(raw) };
      }, () => mockAIProvider.extractJobFromText(input));
    },
    extractJobFromEmail(input: { message: EmailMessage }) {
      return mockAIProvider.extractJobFromEmail(input);
    },
    classifyImportContent(input) {
      return fallback(async () => {
        const raw = await askOllama({ prompt: `Classify this import as JSON only: {"kind":"clients|jobs|invoices|remember|mixed","confidence":0.8}. Text:\n${input.text.slice(0, 2000)}`, config, category: "fast_text", responseFormat: "json" });
        const parsed = JSON.parse(raw) as { kind?: ImportKind };
        return parsed.kind ?? mockAIProvider.classifyImportContent(input);
      }, () => mockAIProvider.classifyImportContent(input));
    },
    suggestImportColumnMapping(input) {
      return fallback(async () => {
        const raw = await askOllama({ prompt: `Map these columns to safe app fields. Return JSON object only. Columns: ${input.columns.join(", ")}`, config, category: "fast_text", responseFormat: "json" });
        const parsed = JSON.parse(raw) as Record<string, string>;
        return Object.keys(parsed).length ? parsed : mockAIProvider.suggestImportColumnMapping(input);
      }, () => mockAIProvider.suggestImportColumnMapping(input));
    },
    analyseBusinessHealth(input) {
      return fallback(async () => askOllama({ prompt: `${businessContextPrompt(input)}\nGive a short business health analysis.`, config, category: "complex_reasoning", responseFormat: "text", allowSmartFallback: false }), () => mockAIProvider.analyseBusinessHealth(input));
    },
    answerFromKnowledge(input) {
      return fallback(async () => {
        const fallbackResponse = await mockAIProvider.answerFromKnowledge(input);
        const raw = await askOllama({ prompt: buildPrivateChatPrompt(input), config, category: "fast_text", responseFormat: "json" });
        return parseChatResponse(raw, fallbackResponse);
      }, () => mockAIProvider.answerFromKnowledge(input));
    }
  };
}
