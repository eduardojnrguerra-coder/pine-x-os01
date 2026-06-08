import type { BillingPlanId, SubscriptionState } from "@/src/types/billing";

export function createSubscriptionState(planId: BillingPlanId, foundingMember = false): SubscriptionState {
  const now = new Date().toISOString();
  const isFounding100 = foundingMember || planId === "founding100" || planId === "founding_100";
  return {
    planId,
    status: planId === "free" ? "free" : "active",
    foundingMember: isFounding100,
    foundingMemberBadge: isFounding100,
    provider: "mock",
    isFounding100,
    createdAt: now,
    updatedAt: now
  };
}
