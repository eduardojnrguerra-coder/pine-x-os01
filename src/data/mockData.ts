import { AppState } from "@/src/types";
import { defaultAutomationTemplates } from "@/src/data/automationTemplates";
import { blankUsage } from "@/src/lib/billing/usageTracker";
import { createSubscriptionState } from "@/src/lib/billing/subscriptionState";
import { createDefaultPublicProfile } from "@/src/lib/growth/publicBusinessProfile";
import type { SetupTask } from "@/src/types/setup";

const defaultSetupTasks: SetupTask[] = [
  { id: "business_details", status: "not_started" },
  { id: "business_logo", status: "not_started" },
  { id: "services", status: "not_started" },
  { id: "clients", status: "not_started" },
  { id: "current_jobs", status: "not_started" },
  { id: "calendar", status: "not_started" },
  { id: "connect_contacts", status: "not_started" },
  { id: "connect_calendar", status: "not_started" },
  { id: "contacts_import", status: "not_started" },
  { id: "jobs_calendar", status: "not_started" },
  { id: "invoice_setup", status: "not_started" },
  { id: "automations", status: "not_started" },
  { id: "ai_assistant", status: "not_started" },
  { id: "remember_book", status: "not_started" },
  { id: "import_data", status: "not_started" }
];

export const initialState: AppState = {
  auth: {
    mode: "demo",
    isLoggedIn: false,
    userId: "local-demo-user",
    businessId: "local-demo-business",
    businessName: "",
    supabaseConfigured: false
  },
  sync: {
    status: "local_only",
    pendingCount: 0,
    failedCount: 0,
    supabaseStatus: "unknown"
  },
  onboardingComplete: false,
  currentPlan: "free",
  subscription: {
    ...createSubscriptionState("free"),
    id: "sub-local-demo-user-local-demo-business",
    userId: "local-demo-user",
    businessId: "local-demo-business"
  },
  monthlyUsage: blankUsage("local-demo-user", "local-demo-business"),
  upgradeInterests: [],
  foundingRequests: [],
  setupHelpRequests: [],
  betaFeedback: [],
  referralInfo: undefined,
  publicBusinessProfile: createDefaultPublicProfile({
    profile: {
      businessName: "",
      ownerName: "",
      phone: "",
      whatsapp: "",
      email: "",
      serviceArea: "",
      country: "South Africa",
      currency: "ZAR",
      businessAddress: "",
      vatRegistered: false,
      vatNumber: "",
      bankingDetails: "",
      paymentLink: "",
      helpGoals: []
    },
    userId: "local-demo-user",
    businessId: "local-demo-business"
  }),
  publicRequests: [],
  customerPortalSettings: {
    enabled: false,
    publicBusinessSlug: "my-business"
  },
  customerPortalLinks: [],
  quoteAcceptances: [],
  paymentSettings: {
    id: "payment-settings-local-demo-business",
    userId: "local-demo-user",
    businessId: "local-demo-business",
    bankName: "",
    accountName: "",
    accountNumber: "",
    branchCode: "",
    paymentLink: "",
    paymentReferenceInstructions: "Use your invoice number as payment reference.",
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString()
  },
  referrals: [],
  reviewRequests: [],
  shareEvents: [],
  betaUser: {
    id: "beta-local-demo-user",
    userId: "local-demo-user",
    businessId: "local-demo-business",
    inviteCode: "POCKET-BETA",
    status: "active",
    feedbackCount: 0,
    joinedAt: new Date(0).toISOString(),
    lastActiveAt: new Date(0).toISOString(),
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString()
  },
  betaExitSurveys: [],
  betaInterviewNotes: [],
  currentUser: {
    id: "local-demo-user",
    displayName: "Owner",
    preferredLanguage: "English"
  },
  businessId: "local-demo-business",
  profile: {
    businessName: "",
    ownerName: "",
    phone: "",
    whatsapp: "",
    email: "",
    serviceArea: "",
    country: "South Africa",
    currency: "ZAR",
    businessAddress: "",
    vatRegistered: false,
    vatNumber: "",
    bankingDetails: "",
    paymentLink: "",
    helpGoals: []
  },
  assistantStyle: {
    responseStyle: "short",
    language: "English",
    businessTone: "friendly",
    messageStyle: "polite"
  },
  notifications: {
    enabled: false,
    jobReminders: true,
    quoteFollowUps: true,
    unpaidInvoices: true,
    dailySummary: true,
    customerFollowUps: true,
    recurringServiceReminders: false
  },
  customers: [],
  assets: [],
  jobs: [],
  quotes: [],
  invoices: [],
  documents: [],
  automations: defaultAutomationTemplates,
  setupTasks: defaultSetupTasks,
  serviceTypes: [],
  contactsSync: {
    status: "not_connected",
    saveNewClients: false,
    keepLinkedContactsUpdated: false,
    askBeforeSaving: true
  },
  calendarSync: {
    status: "not_connected",
    addNewScheduledJobs: false,
    updateWhenJobTimeChanges: false,
    askBeforeAdding: true
  },
  rememberItems: [],
  aiChatMessages: [],
  aiMemory: [
    {
      id: "memory-local-tone",
      userId: "local-demo-user",
      businessId: "local-demo-business",
      type: "tone_preference",
      title: "Default customer tone",
      content: "Keep messages clear, friendly, and practical.",
      source: "demo",
      createdAt: new Date(0).toISOString(),
      updatedAt: new Date(0).toISOString(),
      importance: 3,
      tags: ["tone", "messages"],
      isActive: true
    }
  ],
  knowledgeSources: [
    {
      id: "knowledge-local-payment-terms",
      userId: "local-demo-user",
      businessId: "local-demo-business",
      type: "manual",
      title: "Payment terms",
      content: "Default payment terms are payment due within 7 days.",
      createdAt: new Date(0).toISOString()
    }
  ],
  knowledgeChunks: [
    {
      id: "chunk-local-payment-terms",
      userId: "local-demo-user",
      businessId: "local-demo-business",
      sourceId: "knowledge-local-payment-terms",
      content: "Default payment terms are payment due within 7 days.",
      metadata: { topic: "payment_terms" },
      createdAt: new Date(0).toISOString()
    }
  ],
  automationRequests: [],
  integrationConnections: [],
  integrationRequests: [],
  syncLogs: [],
  webhookEndpoints: [],
  webhookEvents: []
};
