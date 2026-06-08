import { freeLimits, PlanId } from "@/src/config/plans";
import { AppState } from "@/src/types";
import { effectivePlanId } from "@/src/lib/billing/plans";

export type FeatureKey =
  | "canCreateUnlimitedCustomers"
  | "canCreateUnlimitedJobs"
  | "canCreateUnlimitedInvoices"
  | "canRemoveBranding"
  | "canUseAiAssistant"
  | "canGeneratePdfInvoices"
  | "canUseSmartFollowUps"
  | "canUseRecurringReminders"
  | "canAddTeamMembers";

const rank: Record<PlanId, number> = {
  free: 0,
  starter: 1,
  pro: 2,
  founding100: 2,
  founding_100: 2,
  team: 3
};

export function getEntitlements(plan: PlanId) {
  const level = rank[effectivePlanId(plan)];
  return {
    canCreateUnlimitedCustomers: level >= 1,
    canCreateUnlimitedJobs: level >= 1,
    canCreateUnlimitedInvoices: level >= 1,
    canRemoveBranding: level >= 1,
    canUseAiAssistant: level >= 2,
    canGeneratePdfInvoices: level >= 2,
    canUseSmartFollowUps: level >= 2,
    canUseRecurringReminders: level >= 2,
    canAddTeamMembers: level >= 3
  };
}

export function isFeatureUnlocked(plan: PlanId, feature: FeatureKey) {
  return getEntitlements(plan)[feature];
}

export function getLimitUsage(state: AppState) {
  return {
    customers: { used: state.customers.length, limit: freeLimits.customers },
    jobs: { used: state.jobs.length, limit: freeLimits.jobs },
    documents: { used: (state.documents ?? []).length, limit: freeLimits.documents }
  };
}

export function getRequiredPlan(feature: FeatureKey): PlanId {
  if (feature === "canAddTeamMembers") return "team";
  if (
    feature === "canUseAiAssistant" ||
    feature === "canGeneratePdfInvoices" ||
    feature === "canUseSmartFollowUps" ||
    feature === "canUseRecurringReminders"
  ) {
    return "pro";
  }
  return "starter";
}
