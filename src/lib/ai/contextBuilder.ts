import { getSmartActionCards } from "@/src/lib/automations";
import { getRelevantMemoryForPrompt } from "@/src/lib/ai/memory";
import { searchUserKnowledge } from "@/src/lib/ai/rag";
import { AppState, Customer, Invoice, Job, MoneyDocument, Quote } from "@/src/types";
import { PrivateBusinessAIContext, ScreenContext } from "@/src/types/ai";

function belongsToUser<T extends { userId?: string; businessId?: string }>(item: T, userId: string, businessId?: string) {
  const userMatches = item.userId === userId;
  const businessMatches = !businessId || item.businessId === businessId;
  return userMatches && businessMatches;
}

function isToday(date: string) {
  return new Date(date).toDateString() === new Date().toDateString();
}

function isOverdue(date: string) {
  return new Date(date).getTime() < Date.now();
}

function selectContext(input: {
  screenContext?: ScreenContext;
  jobs: Job[];
  customers: Customer[];
  invoices: Invoice[];
  documents: MoneyDocument[];
}) {
  const id = input.screenContext?.selectedEntityId;
  if (!id) return undefined;
  return {
    job: input.jobs.find((job) => job.id === id),
    customer: input.customers.find((customer) => customer.id === id),
    invoice: input.invoices.find((invoice) => invoice.id === id) ?? input.documents.find((document) => document.id === id)
  };
}

export function buildPrivateBusinessContext(input: {
  state: AppState;
  userId: string;
  businessId?: string;
  query: string;
  screenContext?: ScreenContext;
}): PrivateBusinessAIContext {
  const { state, userId, businessId, query } = input;
  const jobs = state.jobs.filter((job) => belongsToUser(job, userId, businessId));
  const customers = state.customers.filter((customer) => belongsToUser(customer, userId, businessId));
  const assets = (state.assets ?? []).filter((asset) => belongsToUser(asset, userId, businessId));
  const invoices = state.invoices.filter((invoice) => belongsToUser(invoice, userId, businessId));
  const documents = (state.documents ?? []).filter((document) => belongsToUser(document, userId, businessId));
  const quotes = state.quotes.filter((quote) => belongsToUser(quote, userId, businessId));
  const rememberItems = (state.rememberItems ?? []).filter((item) => belongsToUser(item, userId, businessId));
  const contextState: AppState = { ...state, jobs, customers, assets, invoices, documents, quotes };
  const scan = getSmartActionCards(contextState, state.automations);
  const todaysJobs = jobs.filter((job) => isToday(job.dueDate));
  const overdueJobs = jobs.filter((job) => isOverdue(job.dueDate) && job.status !== "Completed" && job.status !== "Paid");
  const completedJobsNotInvoiced = jobs.filter((job) => job.status === "Completed" && !job.invoiceId && job.paymentStatus !== "Paid");
  const unpaidInvoices = [
    ...invoices.filter((invoice) => invoice.status === "Unpaid"),
    ...documents.filter((document) => document.type !== "Quote" && (document.status === "sent" || document.status === "overdue"))
  ];
  const quotesWaitingForFollowUp: Array<Quote | MoneyDocument> = [
    ...quotes.filter((quote) => quote.status === "Sent"),
    ...documents.filter((document) => document.type === "Quote" && (document.status === "sent" || document.status === "accepted"))
  ];
  const retrievedKnowledge = searchUserKnowledge({
    chunks: state.knowledgeChunks ?? [],
    userId,
    businessId,
    query
  });
  const relevantMemory = getRelevantMemoryForPrompt(state.aiMemory ?? [], userId, query, businessId);
  const contextLabels = [
    state.profile.businessName ? "business profile" : undefined,
    todaysJobs.length ? "today's jobs" : undefined,
    unpaidInvoices.length ? "unpaid invoices" : undefined,
    quotesWaitingForFollowUp.length ? "quotes waiting" : undefined,
    completedJobsNotInvoiced.length ? "completed jobs" : undefined,
    assets.length ? "assets" : undefined,
    rememberItems.length ? "Remember Book" : undefined,
    retrievedKnowledge.length ? "your knowledge" : undefined,
    relevantMemory.length ? "assistant memory" : undefined
  ].filter(Boolean) as string[];

  return {
    userId,
    businessId,
    userProfile: {
      userId,
      name: state.currentUser.displayName || state.profile.ownerName || "Owner",
      preferredTone: state.assistantStyle.responseStyle,
      languagePreference: state.assistantStyle.language,
      businessConfidenceLevel: "starter",
      notificationPreferences: state.notifications
    },
    businessProfile: {
      businessName: state.profile.businessName || "Your business",
      businessType: state.profile.businessType,
      serviceArea: state.profile.serviceArea,
      vatRegistered: Boolean(state.profile.vatRegistered),
      invoicePaymentTerms: state.profile.bankingDetails ? "Payment details saved" : "Payment due within 7 days",
      whatsappTone: state.assistantStyle.messageStyle,
      commonCustomerMessageStyle: state.assistantStyle.businessTone
    },
    currentBusinessData: {
      todaysJobs,
      overdueJobs,
      completedJobsNotInvoiced,
      unpaidInvoices,
      quotesWaitingForFollowUp,
      recentCustomers: customers.slice(0, 5),
      assets,
      remindersDue: scan.cards.map((card) => card.title),
      rememberItems
    },
    selectedContext: selectContext({ screenContext: input.screenContext, jobs, customers, invoices, documents }),
    retrievedKnowledge,
    relevantMemory,
    contextLabels: contextLabels.length ? contextLabels : ["demo context"]
  };
}
