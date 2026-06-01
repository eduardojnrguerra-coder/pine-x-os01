import { AppState } from "@/src/types";
import { effectivePlanId } from "@/src/lib/billing/plans";

export function getEntitlementsForState(state: AppState) {
  const plan = effectivePlanId(state.currentPlan);
  return {
    canCreateUnlimitedCustomers: plan !== "free",
    canCreateUnlimitedJobs: plan !== "free",
    canCreateUnlimitedInvoices: plan !== "free",
    canRemoveBranding: plan !== "free",
    canUseAiAssistant: plan === "pro" || plan === "team",
    canGeneratePdfInvoices: plan === "pro" || plan === "team",
    canUseSmartFollowUps: plan === "pro" || plan === "team",
    canUseRecurringReminders: plan === "pro" || plan === "team",
    canAddTeamMembers: plan === "team"
  };
}
