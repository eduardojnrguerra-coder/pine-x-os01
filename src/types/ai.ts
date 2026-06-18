import type { AppState, Asset, Customer, Invoice, Job, MoneyDocument, Quote } from "@/src/types";
import type { ExtractedEmailJob, EmailMessage } from "@/src/types/email";
import type { SmartActionCard } from "@/src/types/automations";
import type { ImportColumnMap, ImportKind } from "@/src/types/imports";
import type { RememberItem } from "@/src/types/remember";

export type AIProviderType = "mock" | "direct-ollama-dev" | "gateway";
export type AIRole = "system" | "user" | "assistant";
export type AITaskType = "chat" | "summarise" | "draft_message" | "extract_job" | "knowledge";
export type AIModelTaskCategory =
  | "fast_text"
  | "structured_extraction"
  | "complex_reasoning"
  | "vision_analysis"
  | "deterministic_no_ai";
export type AssistantResponseStyle = "friendly" | "professional" | "short" | "detailed";
export type AssistantLanguage = "English" | "Afrikaans later";
export type AssistantBusinessTone = "friendly" | "professional" | "direct" | "premium";
export type AssistantMessageStyle = "polite" | "warm" | "sales-focused" | "simple";

export type AppUser = {
  id: string;
  displayName: string;
  preferredLanguage: AssistantLanguage;
};

export type AssistantStyle = {
  responseStyle: AssistantResponseStyle;
  language: AssistantLanguage;
  businessTone: AssistantBusinessTone;
  messageStyle: AssistantMessageStyle;
};

export type BusinessAIConfig = {
  provider: AIProviderType;
  gatewayUrl: string;
  ollamaBaseUrl: string;
  ollamaModel: string;
  fastModel: string;
  smartModel: string;
  visionModel: string;
  timeoutMs: number;
};

export type TodaySummary = {
  jobsToday: number;
  invoicesUnpaid: number;
  quotesWaiting: number;
  nextRecommendedAction: string;
  text: string;
};

export type MessageTone = "customer_update" | "quote_follow_up" | "payment_reminder" | "professional";

export type ExtractedTextJob = {
  customerName: string;
  phone?: string;
  customerPhone?: string;
  title: string;
  jobTitle?: string;
  requestedWork?: string;
  dateTime?: string;
  preferredDate?: string;
  preferredTime?: string;
  address?: string;
  notes: string;
};

export type SuggestedActionType =
  | "create_job"
  | "view_job"
  | "create_invoice"
  | "send_reminder"
  | "draft_message"
  | "save_note"
  | "add_memory"
  | "add_job_update"
  | "view_customer"
  | "view_invoice"
  | "save_memory"
  | "open_setup_centre"
  | "import_clients"
  | "import_jobs"
  | "setup_calendar"
  | "setup_automations"
  | "request_setup_help"
  | "open_contacts_sync"
  | "open_calendar_sync"
  | "save_client_to_contacts"
  | "add_job_to_calendar"
  | "import_selected_contacts"
  | "save_remember_item"
  | "open_remember_item"
  | "add_remember_to_quote"
  | "add_remember_to_job"
  | "create_supplier"
  | "open_help_article"
  | "open_plan_billing"
  | "request_custom_automation";

export type SuggestedAIAction = {
  id: string;
  type: SuggestedActionType;
  label: string;
  description: string;
  payload?: Record<string, unknown>;
};

export type AIChatMessage = {
  id: string;
  userId: string;
  businessId?: string;
  role: Exclude<AIRole, "system">;
  content: string;
  createdAt: string;
  suggestedActions?: SuggestedAIAction[];
  metadata?: Record<string, unknown>;
};

export type AIChatResponse = {
  answer: string;
  confidence: "low" | "medium" | "high";
  contextUsed: string[];
  suggestedActions: SuggestedAIAction[];
};

export type AIStatus = {
  provider: AIProviderType;
  available: boolean;
  modeLabel: "Demo AI" | "Pine X AI connected" | "AI unavailable" | "Direct Ollama dev mode";
  gatewayUrl?: string;
  baseUrl?: string;
  model?: string;
  fastModel?: string;
  smartModel?: string;
  visionModel?: string;
  selectedModel?: string;
  selectedTaskCategory?: AIModelTaskCategory;
  fastModelAvailable?: boolean;
  smartModelAvailable?: boolean;
  visionModelAvailable?: boolean;
  reachable?: boolean;
  gatewayReachable?: boolean;
  ollamaReachable?: boolean;
  modelAvailable?: boolean;
  generateWorks?: boolean;
  lastRequestTimeMs?: number;
  lastError?: string;
  fallbackUsed?: boolean;
  lastContextUsed?: string[];
  contextCounts?: {
    jobs: number;
    customers: number;
    invoices: number;
  };
};

export type OllamaHealthResult = {
  provider: AIProviderType;
  gatewayUrl?: string;
  baseUrl: string;
  model: string;
  taskCategory?: AIModelTaskCategory;
  selectedModel?: string;
  fastModel?: string;
  smartModel?: string;
  visionModel?: string;
  fastModelAvailable?: boolean;
  smartModelAvailable?: boolean;
  visionModelAvailable?: boolean;
  reachable: boolean;
  gatewayReachable?: boolean;
  ollamaReachable?: boolean;
  modelAvailable: boolean;
  generateWorks: boolean;
  responseTimeMs: number;
  error?: string;
  modeLabel: AIStatus["modeLabel"];
  models?: string[];
  response?: string;
  fallbackUsed?: boolean;
};

export type ScreenContext = {
  screen?: "home" | "assistant" | "job" | "invoice" | "customer" | "money" | "settings";
  selectedEntityId?: string;
  selectedEntityType?: "job" | "invoice" | "customer" | "document";
};

export type BusinessAIInput = {
  state: AppState;
  smartActions: SmartActionCard[];
  context?: PrivateBusinessAIContext;
};

export type BusinessAIProvider = {
  chat: (input: AIChatProviderInput) => Promise<AIChatResponse>;
  summariseToday: (input: BusinessAIInput) => Promise<TodaySummary>;
  suggestNextActions: (input: BusinessAIInput) => Promise<SmartActionCard[]>;
  writeCustomerMessage: (input: BusinessAIInput & { tone: MessageTone; roughText?: string }) => Promise<string>;
  draftPaymentReminder: (input: BusinessAIInput) => Promise<string>;
  draftQuoteFollowUp: (input: BusinessAIInput) => Promise<string>;
  extractJobFromText: (input: { text: string }) => Promise<ExtractedTextJob>;
  extractJobFromEmail: (input: { message: EmailMessage }) => Promise<ExtractedEmailJob | undefined>;
  classifyImportContent: (input: { text: string }) => Promise<ImportKind>;
  suggestImportColumnMapping: (input: { columns: string[] }) => Promise<ImportColumnMap>;
  analyseBusinessHealth: (input: BusinessAIInput) => Promise<string>;
  answerFromKnowledge: (input: AIChatProviderInput) => Promise<AIChatResponse>;
};

export type CreatedJobDraft = Omit<Job, "id">;

export type AIMemoryType =
  | "business_fact"
  | "user_preference"
  | "customer_note"
  | "service_policy"
  | "pricing_guidance"
  | "tone_preference"
  | "recurring_task"
  | "important_deadline"
  | "uploaded_document_summary"
  | "email_summary"
  | "ai_chat_summary";

export type AIMemoryEntry = {
  id: string;
  userId: string;
  businessId?: string;
  type: AIMemoryType;
  title: string;
  content: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  importance: number;
  tags: string[];
  isActive: boolean;
};

export type KnowledgeSourceType = "upload" | "email" | "note" | "job" | "invoice" | "customer" | "manual";

export type KnowledgeSource = {
  id: string;
  userId: string;
  businessId?: string;
  type: KnowledgeSourceType;
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

export type KnowledgeChunk = {
  id: string;
  userId: string;
  businessId?: string;
  sourceId: string;
  content: string;
  embedding?: number[];
  metadata?: Record<string, unknown>;
  createdAt: string;
};

export type PrivateBusinessAIContext = {
  userId: string;
  businessId?: string;
  userProfile: {
    userId: string;
    name: string;
    preferredTone: AssistantResponseStyle;
    languagePreference: AssistantLanguage;
    businessConfidenceLevel: "starter" | "steady" | "advanced";
    notificationPreferences: AppState["notifications"];
  };
  businessProfile: {
    businessName: string;
    businessType?: string;
    serviceArea: string;
    vatRegistered: boolean;
    invoicePaymentTerms?: string;
    whatsappTone: AssistantMessageStyle;
    commonCustomerMessageStyle: AssistantBusinessTone;
  };
  currentBusinessData: {
    todaysJobs: Job[];
    overdueJobs: Job[];
    completedJobsNotInvoiced: Job[];
    unpaidInvoices: Array<Invoice | MoneyDocument>;
    quotesWaitingForFollowUp: Array<Quote | MoneyDocument>;
    recentCustomers: Customer[];
    assets: Asset[];
    remindersDue: string[];
    rememberItems: RememberItem[];
  };
  selectedContext?: {
    job?: Job;
    invoice?: Invoice | MoneyDocument;
    customer?: Customer;
  };
  retrievedKnowledge: KnowledgeChunk[];
  relevantMemory: AIMemoryEntry[];
  contextLabels: string[];
};

export type AIChatProviderInput = {
  userId: string;
  businessId?: string;
  messages: Array<Pick<AIChatMessage, "role" | "content">>;
  context: PrivateBusinessAIContext;
  taskType: AITaskType;
};

export type CallAIProviderInput = AIChatProviderInput & {
  screenContext?: ScreenContext;
};
