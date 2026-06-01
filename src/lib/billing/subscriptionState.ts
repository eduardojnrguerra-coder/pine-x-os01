import type { BillingPlanId, SubscriptionState } from "@/src/types/billing";

export function createSubscriptionState(planId: BillingPlanId, foundingMember = false): SubscriptionState {
  return {
    planId,
    status: "mock",
    foundingMember,
    foundingMemberBadge: foundingMember || planId === "founding100",
    updatedAt: new Date().toISOString()
  };
}
