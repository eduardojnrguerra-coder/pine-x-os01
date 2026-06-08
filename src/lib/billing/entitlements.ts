import { AppState } from "@/src/types";
import { effectivePlanId } from "@/src/lib/billing/plans";
import type { Entitlement } from "@/src/types/billing";

function subscriptionHasAccess(state: AppState) {
  const status = state.subscription?.status ?? "unknown";
  if (state.currentPlan === "free") return true;
  if (status === "active" || status === "trialing" || status === "mock") return true;
  if (status === "cancelled" && state.subscription?.currentPeriodEnd) {
    return new Date(state.subscription.currentPeriodEnd).getTime() > Date.now();
  }
  if (status === "past_due" || status === "failed_payment") return true;
  return false;
}

export function getEffectivePlanForAccess(state: AppState) {
  return subscriptionHasAccess(state) ? effectivePlanId(state.currentPlan) : "free";
}

function rank(plan: ReturnType<typeof getEffectivePlanForAccess>) {
  if (plan === "team") return 3;
  if (plan === "pro") return 2;
  if (plan === "starter") return 1;
  return 0;
}

export function hasEntitlement(state: AppState, entitlement: Entitlement) {
  const plan = getEffectivePlanForAccess(state);
  const level = rank(plan);
  const entitlements: Record<Entitlement, boolean> = {
    canUseAI: level >= 2,
    canRemoveBranding: level >= 1,
    canUseAdvancedAutomations: level >= 2,
    canUseIntegrations: level >= 2,
    canUsePublicBusinessProfile: level >= 0,
    canUseReviewRequests: level >= 2,
    canUseReferrals: level >= 0,
    canExportData: level >= 0,
    canInviteTeam: level >= 3,
    canUseAdvancedMoneyWaiting: level >= 2,
    canRequestCustomAutomation: true
  };
  return entitlements[entitlement];
}

export function getEntitlementsForState(state: AppState) {
  const plan = getEffectivePlanForAccess(state);
  return {
    canCreateUnlimitedCustomers: plan !== "free",
    canCreateUnlimitedJobs: plan !== "free",
    canCreateUnlimitedInvoices: plan !== "free",
    canRemoveBranding: plan !== "free",
    canUseAI: hasEntitlement(state, "canUseAI"),
    canUseAiAssistant: hasEntitlement(state, "canUseAI"),
    canGeneratePdfInvoices: plan === "pro" || plan === "team",
    canUseSmartFollowUps: hasEntitlement(state, "canUseAdvancedAutomations"),
    canUseRecurringReminders: hasEntitlement(state, "canUseAdvancedAutomations"),
    canAddTeamMembers: hasEntitlement(state, "canInviteTeam"),
    canUseAdvancedAutomations: hasEntitlement(state, "canUseAdvancedAutomations"),
    canUseIntegrations: hasEntitlement(state, "canUseIntegrations"),
    canUsePublicBusinessProfile: hasEntitlement(state, "canUsePublicBusinessProfile"),
    canUseReviewRequests: hasEntitlement(state, "canUseReviewRequests"),
    canUseReferrals: hasEntitlement(state, "canUseReferrals"),
    canExportData: hasEntitlement(state, "canExportData"),
    canInviteTeam: hasEntitlement(state, "canInviteTeam"),
    canUseAdvancedMoneyWaiting: hasEntitlement(state, "canUseAdvancedMoneyWaiting"),
    canRequestCustomAutomation: true
  };
}
