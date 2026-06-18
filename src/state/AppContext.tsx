import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { mergeAutomationTemplates } from "@/src/data/automationTemplates";
import { initialState } from "@/src/data/mockData";
import { PlanId } from "@/src/config/plans";
import { createSubscriptionState } from "@/src/lib/billing/subscriptionState";
import { ensureMonthlyUsage } from "@/src/lib/billing/usageTracker";
import { mergePublicProfileWithBusinessProfile } from "@/src/lib/growth/publicBusinessProfile";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { createChatMessageId, ensureSuggestedActionIds, repairDuplicateMessageIds } from "@/src/lib/ai/messageIds";
import { AppState, Asset, BusinessProfile, Customer, DocumentStatus, Job, MoneyDocument, NotificationPreferences, SaveStatus } from "@/src/types";
import { AIChatMessage, AIMemoryEntry, AssistantStyle } from "@/src/types/ai";
import { AutomationTemplate, AutomationTemplateId } from "@/src/types/automations";
import { FoundingAccessRequest, MonthlyUsage, SetupHelpRequest, SubscriptionState, UpgradeInterest } from "@/src/types/billing";
import { CalendarSyncSettings } from "@/src/types/calendar";
import { ContactsSyncSettings } from "@/src/types/contacts";
import { BetaExitSurvey, BetaFeedback, BetaUser } from "@/src/types/feedback";
import { PublicBusinessProfile, PublicRequest, Referral, ReferralInfo, ReviewRequest, ShareEvent } from "@/src/types/growth";
import { CustomerPortalLink, CustomerPortalSettings, PaymentSettings, QuoteAcceptance } from "@/src/types/customerPortal";
import { RememberDraft, RememberItem } from "@/src/types/remember";
import { SetupStatus, SetupTaskId } from "@/src/types/setup";
import { AutomationRequest } from "@/src/types/automationRequests";
import { IntegrationConnection, IntegrationRequest, SyncLog, WebhookEndpoint, WebhookEvent } from "@/src/types/integrations";
import type { CloudAuthState, AppSyncState } from "@/src/types/sync";
import type { BusinessLogo } from "@/src/types/businessLogo";
import { isSupabaseConfigured } from "@/src/lib/supabase/client";
import { restoreAuthSession, logoutSupabase } from "@/src/lib/supabase/auth";
import { getFailedSyncCount, getPendingSyncCount } from "@/src/lib/sync/syncStatus";
import { queueSync } from "@/src/lib/sync/syncQueue";
import { createPortalToken, mergePaymentSettings } from "@/src/lib/customerPortal";

const STORAGE_KEY = "pine-x-pocket-os-state";

type AppContextValue = {
  state: AppState;
  hydrated: boolean;
  saveStatus: SaveStatus;
  completeOnboarding: (profile: BusinessProfile, notifications: NotificationPreferences) => void;
  updateBusinessProfile: (profile: Partial<BusinessProfile>) => void;
  setPendingBusinessLogo: (logo?: BusinessLogo) => void;
  saveBusinessLogoRecord: (logo: BusinessLogo) => void;
  updateBusinessLogoRecord: (patch: Partial<BusinessLogo>) => void;
  removeBusinessLogoRecord: () => void;
  addCustomer: (customer: Omit<Customer, "id">) => string;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  importCustomers: (customers: Array<Omit<Customer, "id">>) => number;
  addAsset: (asset: Omit<Asset, "id" | "userId" | "businessId" | "createdAt" | "updatedAt">) => string;
  updateAsset: (id: string, patch: Partial<Asset>) => void;
  addJob: (job: Omit<Job, "id">) => string;
  importJobs: (jobs: Array<Omit<Job, "id">>) => number;
  updateJobStatus: (id: string, status: Job["status"]) => void;
  updateJob: (id: string, patch: Partial<Job>) => void;
  addDocument: (document: Omit<MoneyDocument, "id">) => string;
  updateDocumentStatus: (id: string, status: DocumentStatus) => void;
  convertQuoteToInvoice: (id: string) => void;
  setCurrentPlan: (plan: PlanId) => void;
  incrementUsage: (key: keyof Pick<MonthlyUsage, "jobsCreated" | "customersCreated" | "documentsCreated" | "aiMessagesUsed" | "importsUsed" | "automationsCreated" | "teamMembersUsed">, amount?: number) => void;
  resetMonthlyUsage: () => void;
  updateSubscription: (patch: Partial<SubscriptionState>) => void;
  saveUpgradeInterest: (plan: PlanId, source: string) => void;
  saveFoundingRequest: (request: Omit<FoundingAccessRequest, "id" | "userId" | "businessId" | "createdAt">) => void;
  saveSetupHelpRequest: (request: Omit<SetupHelpRequest, "id" | "userId" | "businessId" | "createdAt">) => void;
  saveBetaFeedback: (feedback: Omit<BetaFeedback, "id" | "userId" | "businessId" | "timestamp">) => void;
  updateBetaUser: (patch: Partial<BetaUser>) => void;
  saveBetaExitSurvey: (survey: Omit<BetaExitSurvey, "id" | "userId" | "businessId" | "createdAt">) => void;
  updatePublicBusinessProfile: (patch: Partial<PublicBusinessProfile>) => void;
  updateCustomerPortalSettings: (patch: Partial<CustomerPortalSettings>) => void;
  updatePaymentSettings: (patch: Partial<PaymentSettings>) => void;
  saveCustomerPortalLink: (link: Omit<CustomerPortalLink, "id" | "userId" | "businessId" | "token" | "status" | "viewCount" | "createdAt" | "updatedAt"> & { token?: string; status?: CustomerPortalLink["status"]; expiresAt?: string }) => CustomerPortalLink;
  saveQuoteAcceptance: (acceptance: Omit<QuoteAcceptance, "id" | "userId" | "businessId" | "acceptedAt" | "createdAt">) => string;
  savePublicRequest: (request: Omit<PublicRequest, "id" | "createdAt" | "status"> & { id?: string; createdAt?: string; status?: PublicRequest["status"] }) => string;
  updatePublicRequest: (id: string, patch: Partial<PublicRequest>) => void;
  saveReferral: (referral: Omit<Referral, "id" | "userId" | "businessId" | "createdAt" | "updatedAt">) => string;
  saveReviewRequest: (request: Omit<ReviewRequest, "id" | "userId" | "businessId" | "createdAt">) => string;
  saveShareEvent: (event: Omit<ShareEvent, "id" | "userId" | "businessId" | "createdAt">) => string;
  saveAutomationRequest: (request: Omit<AutomationRequest, "id" | "userId" | "businessId" | "createdAt" | "updatedAt">) => string;
  updateAutomationRequest: (id: string, patch: Partial<AutomationRequest>) => void;
  updateReferralInfo: (info: ReferralInfo) => void;
  updateNotifications: (notifications: Partial<NotificationPreferences>) => void;
  updateAutomation: (id: AutomationTemplateId, patch: Partial<AutomationTemplate>) => void;
  updateSetupTask: (id: SetupTaskId, status: SetupStatus) => void;
  updateContactsSync: (patch: Partial<ContactsSyncSettings>) => void;
  updateCalendarSync: (patch: Partial<CalendarSyncSettings>) => void;
  addRememberItem: (item: RememberDraft) => string;
  updateRememberItem: (id: string, patch: Partial<RememberItem>) => void;
  addServiceType: (service: string) => void;
  removeServiceType: (service: string) => void;
  updateAssistantStyle: (style: Partial<AssistantStyle>) => void;
  addAIChatMessage: (message: Omit<AIChatMessage, "id" | "userId" | "businessId" | "createdAt">) => AIChatMessage;
  addAIMemory: (memory: Omit<AIMemoryEntry, "id" | "userId" | "businessId" | "createdAt" | "updatedAt">) => void;
  clearAIChatHistory: () => void;
  clearAIMemory: () => void;
  seedAIDemoData: () => void;
  createOtherUserIsolationTestData: () => void;
  resetOnboarding: () => void;
  resetDemoData: () => Promise<void>;
  setCloudAccount: (auth: Partial<CloudAuthState>) => void;
  logoutCloudAccount: () => Promise<void>;
  updateSyncState: (sync: Partial<AppSyncState>) => void;
  moveLocalDataToCloudAccount: () => void;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

function freshInitialState(): AppState {
  return JSON.parse(JSON.stringify(initialState)) as AppState;
}

function scopeRows<T extends { userId?: string; businessId?: string }>(rows: T[] | undefined, userId: string, businessId?: string) {
  return (rows ?? []).map((row) => ({
    ...row,
    userId: row.userId ?? userId,
    businessId: row.businessId ?? businessId
  }));
}

function mergeSetupTasks(tasks: AppState["setupTasks"] | undefined) {
  return initialState.setupTasks.map((task) => tasks?.find((item) => item.id === task.id) ?? task);
}

export function AppProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AppState>(freshInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<AppState>;
          const currentUser = { ...initialState.currentUser, ...parsed.currentUser };
          const businessId = parsed.businessId ?? initialState.businessId;
          setState({
            ...initialState,
            ...parsed,
            auth: { ...initialState.auth, ...parsed.auth, supabaseConfigured: isSupabaseConfigured() },
            sync: { ...initialState.sync, ...parsed.sync },
            currentUser,
            businessId,
            currentPlan: parsed.currentPlan ?? initialState.currentPlan,
            subscription: {
              ...initialState.subscription,
              ...parsed.subscription,
              id: parsed.subscription?.id ?? `sub-${currentUser.id}-${businessId ?? "no-business"}`,
              userId: currentUser.id,
              businessId,
              provider: parsed.subscription?.provider ?? "mock",
              planId: parsed.currentPlan ?? parsed.subscription?.planId ?? initialState.currentPlan
            },
            monthlyUsage: ensureMonthlyUsage(parsed.monthlyUsage, currentUser.id, businessId),
            upgradeInterests: scopeRows(parsed.upgradeInterests, currentUser.id, businessId),
            foundingRequests: scopeRows(parsed.foundingRequests, currentUser.id, businessId),
            setupHelpRequests: scopeRows(parsed.setupHelpRequests, currentUser.id, businessId),
            betaUser: parsed.betaUser ? { ...initialState.betaUser, ...parsed.betaUser, userId: currentUser.id, businessId } : initialState.betaUser,
            betaFeedback: scopeRows(parsed.betaFeedback, currentUser.id, businessId),
            betaExitSurveys: scopeRows(parsed.betaExitSurveys, currentUser.id, businessId),
            betaInterviewNotes: scopeRows(parsed.betaInterviewNotes, currentUser.id, businessId),
            profile: { ...initialState.profile, ...parsed.profile },
            referralInfo: parsed.referralInfo,
            publicBusinessProfile: mergePublicProfileWithBusinessProfile(parsed.publicBusinessProfile, { ...initialState.profile, ...parsed.profile }, currentUser.id, businessId),
            publicRequests: (parsed.publicRequests ?? initialState.publicRequests).map((request) => ({ ...request, userId: request.userId ?? currentUser.id, businessId: request.businessId ?? businessId, updatedAt: request.updatedAt ?? request.createdAt })),
            customerPortalSettings: { ...initialState.customerPortalSettings, ...parsed.customerPortalSettings },
            customerPortalLinks: scopeRows(parsed.customerPortalLinks, currentUser.id, businessId) as CustomerPortalLink[],
            quoteAcceptances: scopeRows(parsed.quoteAcceptances, currentUser.id, businessId) as QuoteAcceptance[],
            paymentSettings: mergePaymentSettings({ existing: parsed.paymentSettings, profile: { ...initialState.profile, ...parsed.profile }, userId: currentUser.id, businessId }),
            referrals: scopeRows(parsed.referrals, currentUser.id, businessId) as Referral[],
            reviewRequests: scopeRows(parsed.reviewRequests, currentUser.id, businessId) as ReviewRequest[],
            shareEvents: scopeRows(parsed.shareEvents, currentUser.id, businessId) as ShareEvent[],
            assistantStyle: { ...initialState.assistantStyle, ...parsed.assistantStyle },
            notifications: { ...initialState.notifications, ...parsed.notifications },
            customers: scopeRows(parsed.customers, currentUser.id, businessId),
            assets: scopeRows(parsed.assets, currentUser.id, businessId) as Asset[],
            jobs: scopeRows(parsed.jobs, currentUser.id, businessId),
            quotes: scopeRows(parsed.quotes, currentUser.id, businessId),
            invoices: scopeRows(parsed.invoices, currentUser.id, businessId),
            documents: scopeRows(parsed.documents, currentUser.id, businessId),
            automations: mergeAutomationTemplates(parsed.automations),
            setupTasks: mergeSetupTasks(parsed.setupTasks),
            serviceTypes: parsed.serviceTypes ?? initialState.serviceTypes,
            contactsSync: { ...initialState.contactsSync, ...parsed.contactsSync },
            calendarSync: { ...initialState.calendarSync, ...parsed.calendarSync },
            rememberItems: scopeRows(parsed.rememberItems, currentUser.id, businessId) as RememberItem[],
            aiChatMessages: repairDuplicateMessageIds(
              scopeRows(parsed.aiChatMessages ?? initialState.aiChatMessages, currentUser.id, businessId) as AIChatMessage[],
              { debugLabel: "hydration" }
            ),
            aiMemory: scopeRows(parsed.aiMemory, currentUser.id, businessId),
            knowledgeSources: scopeRows(parsed.knowledgeSources, currentUser.id, businessId),
            knowledgeChunks: scopeRows(parsed.knowledgeChunks, currentUser.id, businessId),
            automationRequests: scopeRows(parsed.automationRequests, currentUser.id, businessId) as AutomationRequest[],
            integrationConnections: scopeRows(parsed.integrationConnections, currentUser.id, businessId) as IntegrationConnection[],
            integrationRequests: scopeRows(parsed.integrationRequests, currentUser.id, businessId) as IntegrationRequest[],
            syncLogs: scopeRows(parsed.syncLogs, currentUser.id, businessId) as SyncLog[],
            webhookEndpoints: scopeRows(parsed.webhookEndpoints, currentUser.id, businessId) as WebhookEndpoint[],
            webhookEvents: scopeRows(parsed.webhookEvents, currentUser.id, businessId) as WebhookEvent[]
          });
        }
      })
      .then(async () => {
        const restored = await restoreAuthSession().catch(() => undefined);
        if (restored?.ok && restored.userId) {
          const restoredUserId = restored.userId;
          setState((current) => ({
            ...current,
            auth: {
              ...current.auth,
              mode: "cloud",
              isLoggedIn: true,
              userId: restoredUserId,
              email: restored.email,
              supabaseConfigured: isSupabaseConfigured(),
              sessionRestoredAt: new Date().toISOString(),
              lastAuthError: undefined
            },
            currentUser: { ...current.currentUser, id: restoredUserId },
            businessId: current.auth.businessId ?? current.businessId
          }));
        }
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const pendingCount = getPendingSyncCount(state);
    const failedCount = getFailedSyncCount(state);
    if (pendingCount !== state.sync.pendingCount || failedCount !== state.sync.failedCount) {
      setState((current) => ({
        ...current,
        sync: {
          ...current.sync,
          pendingCount,
          failedCount,
          status: failedCount ? "failed" : pendingCount ? "pending" : current.auth.mode === "cloud" ? "synced" : "local_only"
        }
      }));
    }
  }, [hydrated, state]);

  useEffect(() => {
    if (hydrated) {
      setSaveStatus("saving");
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        .then(() => setSaveStatus("saved"))
        .catch((error) => {
          console.warn("Local save failed", error);
          setSaveStatus("error");
        });
    }
  }, [hydrated, state]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      hydrated,
      saveStatus,
      completeOnboarding: (profile, notifications) =>
        setState((current) => ({
          ...current,
          onboardingComplete: true,
          profile,
          notifications: { ...current.notifications, ...notifications }
        })),
      updateBusinessProfile: (profile) =>
        setState((current) => ({
          ...current,
          profile: { ...current.profile, ...profile },
          publicBusinessProfile: profile.logoUri || profile.businessLogo || profile.businessName || profile.phone || profile.whatsapp || profile.email || profile.serviceArea
            ? {
                ...current.publicBusinessProfile,
                businessName: profile.businessName ?? current.publicBusinessProfile.businessName,
                logoUri: profile.logoUri ?? profile.businessLogo?.headerUri ?? profile.businessLogo?.squareUri ?? current.publicBusinessProfile.logoUri,
                phone: profile.phone ?? current.publicBusinessProfile.phone,
                whatsapp: profile.whatsapp ?? current.publicBusinessProfile.whatsapp,
                email: profile.email ?? current.publicBusinessProfile.email,
                areaServed: profile.serviceArea ?? current.publicBusinessProfile.areaServed,
                updatedAt: new Date().toISOString()
              }
            : current.publicBusinessProfile
        })),
      setPendingBusinessLogo: (logo) =>
        setState((current) => ({
          ...current,
          pendingBusinessLogo: logo
        })),
      saveBusinessLogoRecord: (logo) =>
        setState((current) => {
          const now = new Date().toISOString();
          const displayUri = logo.headerUri || logo.squareUri || logo.thumbnailUri || logo.originalUri;
          return {
            ...current,
            pendingBusinessLogo: undefined,
            profile: {
              ...current.profile,
              businessLogo: { ...logo, processingStatus: "ready", updatedAt: now },
              logoUri: displayUri
            },
            publicBusinessProfile: {
              ...current.publicBusinessProfile,
              logoUri: displayUri,
              updatedAt: now
            },
            setupTasks: current.setupTasks.map((task) => task.id === "business_logo" ? { ...task, status: "complete", updatedAt: now } : task)
          };
        }),
      updateBusinessLogoRecord: (patch) =>
        setState((current) => {
          if (!current.profile.businessLogo) return current;
          const now = new Date().toISOString();
          const logo = { ...current.profile.businessLogo, ...patch, updatedAt: now };
          const displayUri = logo.headerUri || logo.squareUri || logo.thumbnailUri || logo.originalUri;
          return {
            ...current,
            profile: { ...current.profile, businessLogo: logo, logoUri: displayUri },
            publicBusinessProfile: { ...current.publicBusinessProfile, logoUri: displayUri, updatedAt: now }
          };
        }),
      removeBusinessLogoRecord: () =>
        setState((current) => {
          const now = new Date().toISOString();
          return {
            ...current,
            pendingBusinessLogo: undefined,
            profile: {
              ...current.profile,
              businessLogo: undefined,
              logoUri: undefined
            },
            publicBusinessProfile: {
              ...current.publicBusinessProfile,
              logoUri: undefined,
              updatedAt: now
            },
            setupTasks: current.setupTasks.map((task) => task.id === "business_logo" ? { ...task, status: "not_started", updatedAt: now } : task)
          };
        }),
      addCustomer: (customer) => {
        const id = `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const now = new Date().toISOString();
        setState((current) => ({
          ...current,
          monthlyUsage: { ...ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId), customersCreated: ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId).customersCreated + 1, updatedAt: now },
          customers: [{
            ...customer,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: customer.createdAt ?? now,
            updatedAt: customer.updatedAt ?? now,
            syncStatus: current.auth.mode === "cloud" ? "pending" : "local_only",
            localUpdatedAt: now,
            contactSyncStatus: customer.contactSyncStatus ?? "not_connected"
          }, ...current.customers]
        }));
        if (state.auth.mode === "cloud") queueSync({ table: "customers", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        if (!state.customers.length) trackSafeEvent("first_customer_created", { screen: "app_context", entityType: "customer" }).catch(() => undefined);
        return id;
      },
      updateCustomer: (id, patch) =>
        setState((current) => ({
          ...current,
          customers: current.customers.map((customer) => {
            const now = new Date().toISOString();
            return customer.id === id ? { ...customer, ...patch, updatedAt: now, localUpdatedAt: now, syncStatus: current.auth.mode === "cloud" ? "pending" : customer.syncStatus ?? "local_only" } : customer;
          })
        })),
      importCustomers: (customers) => {
        let count = 0;
        setState((current) => {
          const stamped = customers.map((customer, index) => ({
            ...customer,
            id: `c-import-${Date.now()}-${index}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            contactSyncStatus: customer.contactSyncStatus ?? "not_connected"
          }));
          count = stamped.length;
          return {
            ...current,
            customers: [...stamped, ...current.customers]
          };
        });
        return count;
      },
      addAsset: (asset) => {
        const id = `asset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const now = new Date().toISOString();
        setState((current) => ({
          ...current,
          assets: [{
            ...asset,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: now,
            updatedAt: now
          }, ...(current.assets ?? [])]
        }));
        if (state.auth.mode === "cloud") queueSync({ table: "jobs", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        return id;
      },
      updateAsset: (id, patch) =>
        setState((current) => ({
          ...current,
          assets: (current.assets ?? []).map((asset) => asset.id === id ? { ...asset, ...patch, updatedAt: new Date().toISOString() } : asset)
        })),
      addJob: (job) => {
        const id = `j-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const now = new Date().toISOString();
        setState((current) => ({
          ...current,
          monthlyUsage: { ...ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId), jobsCreated: ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId).jobsCreated + 1, updatedAt: now },
          jobs: [{
            ...job,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: job.createdAt ?? now,
            updatedAt: job.updatedAt ?? now,
            scheduledAt: job.scheduledAt ?? job.dueDate,
            latestUpdate: job.latestUpdate ?? "Job created.",
            latestUpdateAt: job.latestUpdateAt ?? now,
            latestUpdateBy: job.latestUpdateBy ?? "You",
            activityLog: job.activityLog ?? [{ id: `a-${Date.now()}`, text: "Job created", createdAt: now }],
            paymentStatus: job.paymentStatus ?? "Not invoiced",
            syncStatus: current.auth.mode === "cloud" ? "pending" : "local_only",
            localUpdatedAt: now,
            calendarSyncStatus: job.calendarSyncStatus ?? "not_connected"
          }, ...current.jobs]
        }));
        return id;
      },
      importJobs: (jobs) => {
        let count = 0;
        setState((current) => {
          const now = new Date().toISOString();
          const stamped = jobs.map((job, index) => ({
            ...job,
            id: `j-import-${Date.now()}-${index}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            customerId: job.customerId || current.customers.find((customer) => customer.name.toLowerCase() === job.customerName?.toLowerCase())?.id || "",
            createdAt: job.createdAt ?? now,
            updatedAt: job.updatedAt ?? now,
            scheduledAt: job.scheduledAt ?? job.dueDate,
            latestUpdate: job.latestUpdate ?? "Imported from file.",
            latestUpdateAt: job.latestUpdateAt ?? now,
            latestUpdateBy: job.latestUpdateBy ?? "Pocket OS",
            activityLog: job.activityLog ?? [{ id: `a-${Date.now()}-${index}`, text: "Imported from file", createdAt: now }],
            paymentStatus: job.paymentStatus ?? "Not invoiced",
            calendarSyncStatus: job.calendarSyncStatus ?? "not_connected"
          }));
          count = stamped.length;
          return {
            ...current,
            jobs: [...stamped, ...current.jobs]
          };
        });
        return count;
      },
      updateJobStatus: (id, status) =>
        setState((current) => ({
          ...current,
          jobs: current.jobs.map((job) => {
            if (job.id !== id) return job;
            const now = new Date().toISOString();
            return {
              ...job,
              status,
              completedAt: status === "Completed" ? now : job.completedAt,
              updatedAt: now,
              latestUpdate: status === "Completed" ? "Job completed. Invoice still needs to be sent." : `Job marked ${status}.`,
              latestUpdateAt: now,
              latestUpdateBy: "You",
              activityLog: [
                ...(job.activityLog ?? []),
                { id: `a-${Date.now()}`, text: `Marked ${status}`, createdAt: now }
              ]
            };
          })
        })),
      updateJob: (id, patch) =>
        {
          setState((current) => ({
            ...current,
            jobs: current.jobs.map((job) => {
              const now = new Date().toISOString();
              return job.id === id ? { ...job, ...patch, updatedAt: now, localUpdatedAt: now, syncStatus: current.auth.mode === "cloud" ? "pending" : job.syncStatus ?? "local_only" } : job;
            })
          }));
          if (state.auth.mode === "cloud") queueSync({ table: "jobs", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        },
      addDocument: (document) => {
        const id = `d-${Date.now()}`;
        const now = new Date().toISOString();
        const isFirstQuote = !(state.documents ?? []).some((item) => item.type === "Quote") && document.type === "Quote";
        const isFirstInvoice = !(state.documents ?? []).some((item) => item.type !== "Quote") && document.type !== "Quote";
        setState((current) => ({
          ...current,
          monthlyUsage: { ...ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId), documentsCreated: ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId).documentsCreated + 1, updatedAt: now },
          documents: [{ ...document, id, userId: current.currentUser.id, businessId: current.businessId, createdAt: document.createdAt ?? now, updatedAt: document.updatedAt ?? now, syncStatus: current.auth.mode === "cloud" ? "pending" : "local_only", localUpdatedAt: now }, ...(current.documents ?? [])]
        }));
        if (state.auth.mode === "cloud") queueSync({ table: "documents", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        if (isFirstQuote) trackSafeEvent("first_quote_created", { screen: "app_context", entityType: "quote" }).catch(() => undefined);
        if (isFirstInvoice) trackSafeEvent("first_invoice_created", { screen: "app_context", entityType: "invoice" }).catch(() => undefined);
        return id;
      },
      updateDocumentStatus: (id, status) =>
        {
          setState((current) => ({
            ...current,
            documents: (current.documents ?? []).map((document) =>
              document.id === id ? { ...document, status, updatedAt: new Date().toISOString(), localUpdatedAt: new Date().toISOString(), syncStatus: current.auth.mode === "cloud" ? "pending" : document.syncStatus ?? "local_only" } : document
            )
          }));
          if (state.auth.mode === "cloud") queueSync({ table: "documents", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        },
      convertQuoteToInvoice: (id) =>
        setState((current) => ({
          ...current,
          documents: (current.documents ?? []).map((document) =>
            document.id === id && document.type === "Quote"
              ? { ...document, type: document.vatRegistered ? "Tax Invoice" : "Invoice", status: "draft", number: `INV-${Date.now().toString().slice(-5)}`, updatedAt: new Date().toISOString() }
              : document
          )
        })),
      setCurrentPlan: (plan) => {
        trackSafeEvent("plan_changed", { screen: "app_context", plan }).catch(() => undefined);
        setState((current) => ({
          ...current,
          currentPlan: plan,
          subscription: {
            ...current.subscription,
            ...createSubscriptionState(plan, plan === "founding100" || plan === "founding_100" || current.subscription?.foundingMember),
            id: current.subscription?.id ?? `sub-${current.currentUser.id}-${current.businessId ?? "no-business"}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            planId: plan
          }
        }));
      },
      incrementUsage: (key, amount = 1) =>
        setState((current) => {
          const usage = ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId);
          return { ...current, monthlyUsage: { ...usage, [key]: usage[key] + amount, updatedAt: new Date().toISOString() } };
        }),
      resetMonthlyUsage: () =>
        setState((current) => ({ ...current, monthlyUsage: ensureMonthlyUsage(undefined, current.currentUser.id, current.businessId) })),
      updateSubscription: (patch) =>
        setState((current) => ({
          ...current,
          currentPlan: patch.planId ?? current.currentPlan,
          subscription: {
            ...current.subscription,
            ...patch,
            id: current.subscription?.id ?? `sub-${current.currentUser.id}-${current.businessId ?? "no-business"}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            updatedAt: new Date().toISOString()
          }
        })),
      saveUpgradeInterest: (plan, source) =>
        setState((current) => ({
          ...current,
          upgradeInterests: [{
            id: `upgrade-${Date.now()}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            selectedPlan: plan,
            source,
            createdAt: new Date().toISOString()
          }, ...(current.upgradeInterests ?? [])]
        })),
      saveFoundingRequest: (request) =>
        setState((current) => ({
          ...current,
          foundingRequests: [{
            ...request,
            id: `founding-${Date.now()}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: new Date().toISOString()
          }, ...(current.foundingRequests ?? [])]
        })),
      saveSetupHelpRequest: (request) =>
        setState((current) => ({
          ...current,
          setupHelpRequests: [{
            ...request,
            id: `setup-help-${Date.now()}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: new Date().toISOString()
          }, ...(current.setupHelpRequests ?? [])]
        })),
      saveBetaFeedback: (feedback) =>
        setState((current) => {
          const now = new Date().toISOString();
          return {
            ...current,
            betaUser: current.betaUser ? { ...current.betaUser, feedbackCount: (current.betaUser.feedbackCount ?? 0) + 1, lastActiveAt: now, updatedAt: now } : current.betaUser,
            betaFeedback: [{
              ...feedback,
              id: `feedback-${Date.now()}`,
              userId: current.currentUser.id,
              businessId: current.businessId,
              timestamp: now
            }, ...(current.betaFeedback ?? [])]
          };
        }),
      updateBetaUser: (patch) =>
        setState((current) => {
          const now = new Date().toISOString();
          const currentBetaUser = current.betaUser ?? {
            id: `beta-${current.currentUser.id}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            inviteCode: "POCKET-BETA",
            status: "active",
            feedbackCount: 0,
            joinedAt: now,
            createdAt: now,
            updatedAt: now
          };
          return {
            ...current,
            betaUser: {
              ...currentBetaUser,
              ...patch,
              userId: current.currentUser.id,
              businessId: current.businessId,
              updatedAt: now
            }
          };
        }),
      saveBetaExitSurvey: (survey) =>
        setState((current) => ({
          ...current,
          betaUser: current.betaUser ? { ...current.betaUser, status: "completed", updatedAt: new Date().toISOString() } : current.betaUser,
          betaExitSurveys: [{
            ...survey,
            id: `beta-survey-${Date.now()}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: new Date().toISOString()
          }, ...(current.betaExitSurveys ?? [])]
        })),
      updatePublicBusinessProfile: (patch) =>
        {
          setState((current) => {
            const now = new Date().toISOString();
            const profile = mergePublicProfileWithBusinessProfile(current.publicBusinessProfile, current.profile, current.currentUser.id, current.businessId);
            return {
              ...current,
              publicBusinessProfile: {
                ...profile,
                ...patch,
                userId: current.currentUser.id,
                businessId: current.businessId,
                updatedAt: now
              }
            };
          });
          if (state.auth.mode === "cloud" && state.publicBusinessProfile?.id) queueSync({ table: "public_business_profiles", recordId: state.publicBusinessProfile.id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        },
      updateCustomerPortalSettings: (patch) =>
        setState((current) => ({
          ...current,
          customerPortalSettings: { ...current.customerPortalSettings, ...patch }
        })),
      updatePaymentSettings: (patch) =>
        setState((current) => {
          const now = new Date().toISOString();
          const existing = mergePaymentSettings({ existing: current.paymentSettings, profile: current.profile, userId: current.currentUser.id, businessId: current.businessId });
          return {
            ...current,
            paymentSettings: {
              ...existing,
              ...patch,
              userId: current.currentUser.id,
              businessId: current.businessId,
              updatedAt: now,
              syncStatus: current.auth.mode === "cloud" ? "pending" : "local_only"
            }
          };
        }),
      saveCustomerPortalLink: (link) => {
        const now = new Date().toISOString();
        const id = `portal-link-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const savedLink: CustomerPortalLink = {
          ...link,
          id,
          userId: state.currentUser.id,
          businessId: state.businessId,
          token: link.token ?? createPortalToken(link.type),
          status: link.status ?? "active",
          viewCount: 0,
          createdAt: now,
          updatedAt: now,
          syncStatus: state.auth.mode === "cloud" ? "pending" : "local_only",
          localUpdatedAt: now
        };
        setState((current) => ({
          ...current,
          customerPortalLinks: [savedLink, ...(current.customerPortalLinks ?? [])]
        }));
        if (state.auth.mode === "cloud") queueSync({ table: "customer_portal_links", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        return savedLink;
      },
      saveQuoteAcceptance: (acceptance) => {
        const now = new Date().toISOString();
        const id = `quote-acceptance-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        setState((current) => ({
          ...current,
          quoteAcceptances: [{
            ...acceptance,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            acceptedAt: now,
            createdAt: now,
            syncStatus: current.auth.mode === "cloud" ? "pending" : "local_only"
          }, ...(current.quoteAcceptances ?? [])]
        }));
        if (state.auth.mode === "cloud") queueSync({ table: "quote_acceptances", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        return id;
      },
      savePublicRequest: (request) => {
        const id = request.id ?? `public-request-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const now = new Date().toISOString();
        setState((current) => ({
          ...current,
          publicRequests: [{
            ...request,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            status: request.status ?? "new",
            createdAt: request.createdAt ?? now,
            updatedAt: request.updatedAt ?? now
          }, ...(current.publicRequests ?? [])]
        }));
        if (state.auth.mode === "cloud") queueSync({ table: "public_requests", recordId: id, operation: "upsert", userId: state.currentUser.id, businessId: state.businessId }).catch(() => undefined);
        return id;
      },
      updatePublicRequest: (id, patch) =>
        setState((current) => ({
          ...current,
          publicRequests: (current.publicRequests ?? []).map((request) =>
            request.id === id ? { ...request, ...patch, updatedAt: new Date().toISOString() } : request
          )
        })),
      saveReferral: (referral) => {
        const id = `referral-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const now = new Date().toISOString();
        setState((current) => ({
          ...current,
          referrals: [{
            ...referral,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: now,
            updatedAt: now
          }, ...(current.referrals ?? [])]
        }));
        return id;
      },
      saveReviewRequest: (request) => {
        const id = `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        setState((current) => ({
          ...current,
          reviewRequests: [{
            ...request,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: new Date().toISOString()
          }, ...(current.reviewRequests ?? [])]
        }));
        return id;
      },
      saveShareEvent: (event) => {
        const id = `share-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        setState((current) => ({
          ...current,
          shareEvents: [{
            ...event,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: new Date().toISOString()
          }, ...(current.shareEvents ?? [])]
        }));
        return id;
      },
      saveAutomationRequest: (request) => {
        const id = `automation-request-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const now = new Date().toISOString();
        setState((current) => ({
          ...current,
          automationRequests: [{
            ...request,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: now,
            updatedAt: now,
            syncStatus: current.auth.mode === "cloud" ? "pending" : "local_only",
            localUpdatedAt: now
          }, ...(current.automationRequests ?? [])]
        }));
        return id;
      },
      updateAutomationRequest: (id, patch) =>
        setState((current) => ({
          ...current,
          automationRequests: (current.automationRequests ?? []).map((request) =>
            request.id === id ? { ...request, ...patch, updatedAt: new Date().toISOString() } : request
          )
        })),
      updateReferralInfo: (info) =>
        setState((current) => ({ ...current, referralInfo: { ...current.referralInfo, ...info } })),
      updateNotifications: (notifications) =>
        setState((current) => ({
          ...current,
          notifications: { ...current.notifications, ...notifications }
        })),
      updateAutomation: (id, patch) =>
        setState((current) => ({
          ...current,
          automations: mergeAutomationTemplates(current.automations).map((automation) =>
            automation.id === id
              ? { ...automation, ...patch, settings: { ...automation.settings, ...patch.settings } }
              : automation
          )
        })),
      updateSetupTask: (id, status) =>
        setState((current) => ({
          ...current,
          setupTasks: current.setupTasks.map((task) => task.id === id ? { ...task, status, updatedAt: new Date().toISOString() } : task)
        })),
      updateContactsSync: (patch) =>
        setState((current) => ({
          ...current,
          contactsSync: { ...current.contactsSync, ...patch }
        })),
      updateCalendarSync: (patch) =>
        setState((current) => ({
          ...current,
          calendarSync: { ...current.calendarSync, ...patch }
        })),
      addRememberItem: (item) => {
        const id = `remember-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const now = new Date().toISOString();
        setState((current) => ({
          ...current,
          rememberItems: [{
            ...item,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            tags: item.tags ?? [],
            createdAt: now,
            updatedAt: now
          }, ...(current.rememberItems ?? [])]
        }));
        return id;
      },
      updateRememberItem: (id, patch) =>
        setState((current) => ({
          ...current,
          rememberItems: (current.rememberItems ?? []).map((item) => item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item)
        })),
      addServiceType: (service) =>
        setState((current) => {
          const clean = service.trim();
          if (!clean || current.serviceTypes.some((item) => item.toLowerCase() === clean.toLowerCase())) return current;
          return { ...current, serviceTypes: [...current.serviceTypes, clean] };
        }),
      removeServiceType: (service) =>
        setState((current) => ({
          ...current,
          serviceTypes: current.serviceTypes.filter((item) => item !== service)
        })),
      updateAssistantStyle: (style) =>
        setState((current) => ({
          ...current,
          assistantStyle: { ...current.assistantStyle, ...style },
          currentUser: style.language ? { ...current.currentUser, preferredLanguage: style.language } : current.currentUser
        })),
      addAIChatMessage: (message) => {
        const now = new Date().toISOString();
        const fullMessage: AIChatMessage = {
          ...message,
          id: createChatMessageId(),
          userId: state.currentUser.id,
          businessId: state.businessId,
          createdAt: now,
          suggestedActions: ensureSuggestedActionIds(message.suggestedActions)
        };
        setState((current) => ({
          ...current,
          aiChatMessages: repairDuplicateMessageIds([
            ...(current.aiChatMessages ?? []),
            { ...fullMessage, userId: current.currentUser.id, businessId: current.businessId }
          ], { debugLabel: "append" })
        }));
        return fullMessage;
      },
      addAIMemory: (memory) =>
        setState((current) => {
          const now = new Date().toISOString();
          return {
            ...current,
            aiMemory: [
              {
                ...memory,
                id: `mem-${Date.now()}`,
                userId: current.currentUser.id,
                businessId: current.businessId,
                createdAt: now,
                updatedAt: now
              },
              ...(current.aiMemory ?? [])
            ]
          };
        }),
      clearAIChatHistory: () =>
        setState((current) => ({
          ...current,
          aiChatMessages: (current.aiChatMessages ?? []).filter((message) => message.userId !== current.currentUser.id)
        })),
      clearAIMemory: () =>
        setState((current) => ({
          ...current,
          aiMemory: (current.aiMemory ?? []).filter((memory) => memory.userId !== current.currentUser.id)
        })),
      seedAIDemoData: () =>
        setState((current) => {
          const now = new Date().toISOString();
          return {
            ...current,
            aiMemory: [
              {
                id: `mem-ai-demo-${Date.now()}`,
                userId: current.currentUser.id,
                businessId: current.businessId,
                type: "pricing_guidance",
                title: "Call-out fee",
                content: "Charges R450 call-out fee.",
                source: "qa",
                createdAt: now,
                updatedAt: now,
                importance: 3,
                tags: ["pricing", "call-out"],
                isActive: true
              },
              ...(current.aiMemory ?? [])
            ],
            knowledgeChunks: [
              {
                id: `kc-ai-demo-${Date.now()}`,
                userId: current.currentUser.id,
                businessId: current.businessId,
                sourceId: "qa-ai-demo",
                content: "Customer messages should be short, professional, and clear.",
                metadata: { source: "qa" },
                createdAt: now
              },
              ...(current.knowledgeChunks ?? [])
            ]
          };
        }),
      createOtherUserIsolationTestData: () =>
        setState((current) => {
          const otherUserId = "qa-other-user";
          const otherBusinessId = "qa-other-business";
          const now = new Date().toISOString();
          return {
            ...current,
            customers: [
              { id: `c-other-${Date.now()}`, userId: otherUserId, businessId: otherBusinessId, name: "Other User Customer", phone: "000", whatsapp: "000", email: "other@example.com", address: "", notes: "Should never appear in assistant context." },
              ...current.customers
            ],
            jobs: [
              { id: `j-other-${Date.now()}`, userId: otherUserId, businessId: otherBusinessId, customerId: "c-other", customerName: "Other User Customer", title: "Other user hidden job", description: "Hidden", dueDate: now, price: 9999, status: "Completed", notes: "Hidden from current user." },
              ...current.jobs
            ],
            documents: [
              { id: `d-other-${Date.now()}`, userId: otherUserId, businessId: otherBusinessId, type: "Invoice", number: "INV-OTHER", issueDate: now, dueDate: now, businessName: "Other business", businessAddress: "", businessPhone: "", businessEmail: "", vatRegistered: false, pricingMode: "vatExclusive", customerName: "Other User Customer", customerAddress: "", customerEmail: "", lineItems: [{ description: "Hidden invoice", quantity: 1, price: 9999, discount: 0 }], subtotal: 9999, vatAmount: 0, total: 9999, paymentTerms: "", bankingDetails: "", notes: "", status: "overdue", pineXBranding: true },
              ...(current.documents ?? [])
            ],
            aiMemory: [
              { id: `mem-other-${Date.now()}`, userId: otherUserId, businessId: otherBusinessId, type: "business_fact", title: "Other user secret", content: "This memory must not appear.", source: "qa", createdAt: now, updatedAt: now, importance: 5, tags: ["privacy"], isActive: true },
              ...(current.aiMemory ?? [])
            ],
            knowledgeChunks: [
              { id: `kc-other-${Date.now()}`, userId: otherUserId, businessId: otherBusinessId, sourceId: "other-source", content: "Other user knowledge must not appear.", createdAt: now },
              ...(current.knowledgeChunks ?? [])
            ]
          };
        }),
      resetOnboarding: () => setState((current) => ({ ...current, onboardingComplete: false })),
      resetDemoData: async () => {
        await AsyncStorage.removeItem(STORAGE_KEY);
        setState(freshInitialState());
      },
      setCloudAccount: (auth) =>
        setState((current) => {
          const userId = auth.userId ?? current.currentUser.id;
          const businessId = auth.businessId ?? current.businessId ?? `business-${Date.now()}`;
          const businessName = auth.businessName ?? (current.profile.businessName || "My Business");
          const now = new Date().toISOString();
          return {
            ...current,
            auth: {
              ...current.auth,
              ...auth,
              mode: "cloud",
              isLoggedIn: true,
              userId,
              businessId,
              businessName,
              supabaseConfigured: isSupabaseConfigured(),
              sessionRestoredAt: auth.sessionRestoredAt ?? now,
              lastAuthError: undefined
            },
            currentUser: {
              ...current.currentUser,
              id: userId,
              displayName: current.currentUser.displayName || current.profile.ownerName || "Owner"
            },
            businessId,
            profile: { ...current.profile, businessName },
            subscription: {
              ...current.subscription,
              id: current.subscription?.id ?? `sub-${userId}-${businessId}`,
              userId,
              businessId,
              provider: current.subscription?.provider ?? "mock",
              createdAt: current.subscription?.createdAt ?? now,
              updatedAt: now
            },
            monthlyUsage: ensureMonthlyUsage({ ...current.monthlyUsage, userId, businessId }, userId, businessId),
            sync: {
              ...current.sync,
              status: "pending",
              supabaseStatus: isSupabaseConfigured() ? "unknown" : "not_configured"
            }
          };
        }),
      logoutCloudAccount: async () => {
        await logoutSupabase().catch(() => undefined);
        setState((current) => ({
          ...current,
          auth: {
            ...initialState.auth,
            supabaseConfigured: isSupabaseConfigured()
          },
          sync: {
            ...current.sync,
            status: "local_only",
            supabaseStatus: isSupabaseConfigured() ? "unknown" : "not_configured"
          }
        }));
      },
      updateSyncState: (sync) =>
        setState((current) => ({
          ...current,
          sync: { ...current.sync, ...sync }
        })),
      moveLocalDataToCloudAccount: () =>
        setState((current) => {
          if (current.auth.mode !== "cloud" || !current.auth.userId) return current;
          const now = new Date().toISOString();
          const userId = current.auth.userId;
          const businessId = current.auth.businessId ?? current.businessId;
          return {
            ...current,
            currentUser: { ...current.currentUser, id: userId },
            businessId,
            customers: current.customers.map((item) => ({ ...item, userId, businessId, syncStatus: "pending", localUpdatedAt: now, updatedAt: item.updatedAt ?? now })),
            jobs: current.jobs.map((item) => ({ ...item, userId, businessId, syncStatus: "pending", localUpdatedAt: now, updatedAt: item.updatedAt ?? now })),
            documents: (current.documents ?? []).map((item) => ({ ...item, userId, businessId, syncStatus: "pending", localUpdatedAt: now, updatedAt: item.updatedAt ?? now })),
            automationRequests: (current.automationRequests ?? []).map((item) => ({ ...item, userId, businessId, syncStatus: "pending", localUpdatedAt: now, updatedAt: item.updatedAt ?? now })),
            customerPortalLinks: (current.customerPortalLinks ?? []).map((item) => ({ ...item, userId, businessId, syncStatus: "pending", localUpdatedAt: now, updatedAt: item.updatedAt ?? now })),
            quoteAcceptances: (current.quoteAcceptances ?? []).map((item) => ({ ...item, userId, businessId, syncStatus: "pending" })),
            paymentSettings: { ...current.paymentSettings, userId, businessId, syncStatus: "pending", updatedAt: now },
            publicRequests: (current.publicRequests ?? []).map((item) => ({ ...item, userId, businessId, updatedAt: item.updatedAt ?? now })),
            sync: { ...current.sync, status: "pending", pendingCount: current.customers.length + current.jobs.length + (current.documents ?? []).length + (current.automationRequests ?? []).length + (current.customerPortalLinks ?? []).length + (current.quoteAcceptances ?? []).length + 1 }
          };
        })
    }),
    [hydrated, saveStatus, state]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
