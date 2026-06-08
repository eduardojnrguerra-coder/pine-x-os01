import { createSubscriptionState } from "@/src/lib/billing/subscriptionState";
import type { SubscriptionProvider } from "@/src/lib/billing/subscriptionProvider";
import type { BillingPlanId } from "@/src/types/billing";

export const mockSubscriptionProvider: SubscriptionProvider = {
  async getCurrentSubscription(userId: string, businessId?: string) {
    return {
      ...createSubscriptionState("free"),
      id: `sub-${userId}-${businessId ?? "no-business"}`,
      userId,
      businessId,
      provider: "mock"
    };
  },
  async getCustomerInfo() {
    return { provider: "mock", note: "Real customer info will come from RevenueCat/backend later." };
  },
  async purchasePlan(planId: BillingPlanId) {
    return {
      ok: true,
      message: `Payments are not live yet. Upgrade interest for ${planId === "founding_100" ? "Founding 100" : planId} has been saved.`
    };
  },
  async restorePurchases() {
    return { ok: true, message: "Restore purchases placeholder. RevenueCat/App Store/Google Play are not connected yet." };
  },
  async openManageSubscription() {
    return { ok: true, message: "Manage subscription placeholder. Live billing is not connected yet." };
  }
};

