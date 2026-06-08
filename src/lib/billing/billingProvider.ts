import type { BillingPlanId, BillingProviderResult, SubscriptionState } from "@/src/types/billing";
export type { SubscriptionProvider } from "@/src/lib/billing/subscriptionProvider";

export type BillingProvider = {
  getCustomerInfo?: () => Promise<Record<string, unknown>>;
  purchasePlan: (planId: BillingPlanId) => Promise<BillingProviderResult>;
  restorePurchases: () => Promise<BillingProviderResult>;
  getCurrentSubscription: () => Promise<SubscriptionState | undefined>;
  openManageSubscription?: () => Promise<BillingProviderResult>;
  cancelSubscriptionPlaceholder: () => Promise<BillingProviderResult>;
};
