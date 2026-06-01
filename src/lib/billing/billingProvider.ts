import type { BillingPlanId, BillingProviderResult, SubscriptionState } from "@/src/types/billing";

export type BillingProvider = {
  purchasePlan: (planId: BillingPlanId) => Promise<BillingProviderResult>;
  restorePurchases: () => Promise<BillingProviderResult>;
  getCurrentSubscription: () => Promise<SubscriptionState | undefined>;
  cancelSubscriptionPlaceholder: () => Promise<BillingProviderResult>;
};
