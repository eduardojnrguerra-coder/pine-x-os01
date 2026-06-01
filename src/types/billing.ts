import type { BusinessType } from "@/src/types";

export type BillingPlanId = "free" | "starter" | "pro" | "team" | "founding100";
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
  userId: string;
  businessId?: string;
  monthKey: string;
  jobsCreated: number;
  customersCreated: number;
  documentsCreated: number;
  aiMessagesUsed: number;
  importsUsed: number;
  automationsCreated: number;
  teamMembersUsed: number;
  extraAiMessages: number;
};

export type SubscriptionStatus = "active" | "trialing" | "expired" | "failed_payment" | "mock";

export type SubscriptionState = {
  planId: BillingPlanId;
  status: SubscriptionStatus;
  foundingMember: boolean;
  foundingMemberBadge: boolean;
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
