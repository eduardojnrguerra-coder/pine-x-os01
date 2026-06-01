import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { mergeAutomationTemplates } from "@/src/data/automationTemplates";
import { initialState } from "@/src/data/mockData";
import { PlanId } from "@/src/config/plans";
import { createSubscriptionState } from "@/src/lib/billing/subscriptionState";
import { ensureMonthlyUsage } from "@/src/lib/billing/usageTracker";
import { AppState, Asset, BusinessProfile, Customer, DocumentStatus, Job, MoneyDocument, NotificationPreferences, SaveStatus } from "@/src/types";
import { AIChatMessage, AIMemoryEntry, AssistantStyle } from "@/src/types/ai";
import { AutomationTemplate, AutomationTemplateId } from "@/src/types/automations";
import { FoundingAccessRequest, MonthlyUsage, SetupHelpRequest, SubscriptionState, UpgradeInterest } from "@/src/types/billing";
import { CalendarSyncSettings } from "@/src/types/calendar";
import { ContactsSyncSettings } from "@/src/types/contacts";
import { BetaFeedback } from "@/src/types/feedback";
import { ReferralInfo } from "@/src/types/growth";
import { RememberDraft, RememberItem } from "@/src/types/remember";
import { SetupStatus, SetupTaskId } from "@/src/types/setup";

const STORAGE_KEY = "pine-x-pocket-os-state";

type AppContextValue = {
  state: AppState;
  hydrated: boolean;
  saveStatus: SaveStatus;
  completeOnboarding: (profile: BusinessProfile, notifications: NotificationPreferences) => void;
  updateBusinessProfile: (profile: Partial<BusinessProfile>) => void;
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
            currentUser,
            businessId,
            currentPlan: parsed.currentPlan ?? initialState.currentPlan,
            subscription: { ...initialState.subscription, ...parsed.subscription, planId: parsed.currentPlan ?? parsed.subscription?.planId ?? initialState.currentPlan },
            monthlyUsage: ensureMonthlyUsage(parsed.monthlyUsage, currentUser.id, businessId),
            upgradeInterests: scopeRows(parsed.upgradeInterests, currentUser.id, businessId),
            foundingRequests: scopeRows(parsed.foundingRequests, currentUser.id, businessId),
            setupHelpRequests: scopeRows(parsed.setupHelpRequests, currentUser.id, businessId),
            betaFeedback: scopeRows(parsed.betaFeedback, currentUser.id, businessId),
            referralInfo: parsed.referralInfo,
            profile: { ...initialState.profile, ...parsed.profile },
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
            aiChatMessages: parsed.aiChatMessages ?? initialState.aiChatMessages,
            aiMemory: scopeRows(parsed.aiMemory, currentUser.id, businessId),
            knowledgeSources: scopeRows(parsed.knowledgeSources, currentUser.id, businessId),
            knowledgeChunks: scopeRows(parsed.knowledgeChunks, currentUser.id, businessId)
          });
        }
      })
      .finally(() => setHydrated(true));
  }, []);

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
          profile: { ...current.profile, ...profile }
        })),
      addCustomer: (customer) => {
        const id = `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        setState((current) => ({
          ...current,
          monthlyUsage: { ...ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId), customersCreated: ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId).customersCreated + 1 },
          customers: [{
            ...customer,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            contactSyncStatus: customer.contactSyncStatus ?? "not_connected"
          }, ...current.customers]
        }));
        return id;
      },
      updateCustomer: (id, patch) =>
        setState((current) => ({
          ...current,
          customers: current.customers.map((customer) => (customer.id === id ? { ...customer, ...patch } : customer))
        })),
      importCustomers: (customers) => {
        let count = 0;
        setState((current) => {
          const stamped = customers.map((customer, index) => ({
            ...customer,
            id: `c-import-${Date.now()}-${index}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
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
          monthlyUsage: { ...ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId), jobsCreated: ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId).jobsCreated + 1 },
          jobs: [{
            ...job,
            id,
            userId: current.currentUser.id,
            businessId: current.businessId,
            createdAt: job.createdAt ?? now,
            scheduledAt: job.scheduledAt ?? job.dueDate,
            latestUpdate: job.latestUpdate ?? "Job created.",
            latestUpdateAt: job.latestUpdateAt ?? now,
            latestUpdateBy: job.latestUpdateBy ?? "You",
            activityLog: job.activityLog ?? [{ id: `a-${Date.now()}`, text: "Job created", createdAt: now }],
            paymentStatus: job.paymentStatus ?? "Not invoiced",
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
        setState((current) => ({
          ...current,
          jobs: current.jobs.map((job) => (job.id === id ? { ...job, ...patch } : job))
        })),
      addDocument: (document) => {
        const id = `d-${Date.now()}`;
        setState((current) => ({
          ...current,
          monthlyUsage: { ...ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId), documentsCreated: ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId).documentsCreated + 1 },
          documents: [{ ...document, id, userId: current.currentUser.id, businessId: current.businessId }, ...(current.documents ?? [])]
        }));
        return id;
      },
      updateDocumentStatus: (id, status) =>
        setState((current) => ({
          ...current,
          documents: (current.documents ?? []).map((document) =>
            document.id === id ? { ...document, status } : document
          )
        })),
      convertQuoteToInvoice: (id) =>
        setState((current) => ({
          ...current,
          documents: (current.documents ?? []).map((document) =>
            document.id === id && document.type === "Quote"
              ? { ...document, type: document.vatRegistered ? "Tax Invoice" : "Invoice", status: "draft", number: `INV-${Date.now().toString().slice(-5)}` }
              : document
          )
        })),
      setCurrentPlan: (plan) => setState((current) => ({ ...current, currentPlan: plan, subscription: { ...current.subscription, ...createSubscriptionState(plan, plan === "founding100" || current.subscription?.foundingMember), planId: plan } })),
      incrementUsage: (key, amount = 1) =>
        setState((current) => {
          const usage = ensureMonthlyUsage(current.monthlyUsage, current.currentUser.id, current.businessId);
          return { ...current, monthlyUsage: { ...usage, [key]: usage[key] + amount } };
        }),
      resetMonthlyUsage: () =>
        setState((current) => ({ ...current, monthlyUsage: ensureMonthlyUsage(undefined, current.currentUser.id, current.businessId) })),
      updateSubscription: (patch) =>
        setState((current) => ({
          ...current,
          currentPlan: patch.planId ?? current.currentPlan,
          subscription: { ...current.subscription, ...patch, updatedAt: new Date().toISOString() }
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
        setState((current) => ({
          ...current,
          betaFeedback: [{
            ...feedback,
            id: `feedback-${Date.now()}`,
            userId: current.currentUser.id,
            businessId: current.businessId,
            timestamp: new Date().toISOString()
          }, ...(current.betaFeedback ?? [])]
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
          id: `chat-${Date.now()}`,
          userId: state.currentUser.id,
          businessId: state.businessId,
          createdAt: now
        };
        setState((current) => ({
          ...current,
          aiChatMessages: [...(current.aiChatMessages ?? []), { ...fullMessage, userId: current.currentUser.id, businessId: current.businessId }]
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
      }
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
