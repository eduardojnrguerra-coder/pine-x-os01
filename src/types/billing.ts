import type { BusinessType } from "@/src/types";

export type BillingPlanId = "free" | "starter" | "pro" | "team" | "founding100" | "founding_100";
export type PlanId = BillingPlanId;
export type BillingFeature =
  | "customers"
  | "jobs"
  | "documents"
  | "ai"
  | "automations"
  | "imports"
  | "team"
  | "branding"
  | "vat";

export type UsageLimitName = "customers" | "jobs" | "documents" | "aiMessages" | "imports" | "automations" | "teamMembers";

export type MonthlyUsage = {
  id?: string;
  userId: string;
  businessId?: string;
  monthKey: string;
  month?: string;
  aiWeekKey?: string;
  jobsCreated: number;
  customersCreated: number;
  documentsCreated: number;
  aiMessagesUsed: number;
  importsUsed: number;
  automationsCreated: number;
  teamMembersUsed: number;
  extraAiMessages: number;
  createdAt?: string;
  updatedAt?: string;
};

export type SubscriptionStatus = "free" | "trialing" | "active" | "past_due" | "cancelled" | "expired" | "unknown" | "mock" | "failed_payment";

export type SubscriptionState = {
  planId: BillingPlanId;
  status: SubscriptionStatus;
  foundingMember: boolean;
  foundingMemberBadge: boolean;
  id?: string;
  userId?: string;
  businessId?: string;
  provider?: "mock" | "revenuecat" | "app_store" | "google_play" | "backend";
  providerCustomerId?: string;
  providerSubscriptionId?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  isFounding100?: boolean;
  createdAt?: string;
  simulatedLimitReached?: boolean;
  simulatedFailedPayment?: boolean;
  simulatedExpiredSubscription?: boolean;
  updatedAt: string;
};

export type UpgradeInterest = {
  id: string;
  userId: string;
  businessId?: string;
  selectedPlan: BillingPlanId;
  source: string;
  createdAt: string;
};

export type FoundingAccessRequest = {
  id: string;
  userId: string;
  businessId?: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  businessType?: BusinessType;
  country: string;
  biggestAdminProblem: string;
  wantsSetupHelp: boolean;
  referralCode?: string;
  createdAt: string;
};

export type SetupHelpRequest = {
  id: string;
  userId: string;
  businessId?: string;
  name: string;
  phone: string;
  helpWith: string[];
  notes: string;
  budgetRange: "R999" | "R1,999" | "R2,999" | "Not sure";
  createdAt: string;
};

export type BillingProviderResult = {
  ok: boolean;
  message: string;
};


export type Entitlement =
  | "canUseAI"
  | "canRemoveBranding"
  | "canUseAdvancedAutomations"
  | "canUseIntegrations"
  | "canUsePublicBusinessProfile"
  | "canUseReviewRequests"
  | "canUseReferrals"
  | "canExportData"
  | "canInviteTeam"
  | "canUseAdvancedMoneyWaiting"
  | "canRequestCustomAutomation";

export type Subscription = {
  id: string;
  userId: string;
  businessId?: string;
  planId: BillingPlanId;
  status: SubscriptionStatus;
  provider: "mock" | "revenuecat" | "app_store" | "google_play" | "backend";
  providerCustomerId?: string;
  providerSubscriptionId?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  isFounding100: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UsageCounter = {
  id: string;
  userId: string;
  businessId?: string;
  month: string;
  customersCount: number;
  activeJobsCount: number;
  quotesCreated: number;
  invoicesCreated: number;
  aiMessagesUsed: number;
  exportsUsed: number;
  createdAt: string;
  updatedAt: string;
};
