import type { BillingPlanId, BillingProviderResult, SubscriptionState } from "@/src/types/billing";

export type SubscriptionProvider = {
  getCurrentSubscription: (userId: string, businessId?: string) => Promise<SubscriptionState | undefined>;
  getCustomerInfo: () => Promise<Record<string, unknown>>;
  purchasePlan: (planId: BillingPlanId) => Promise<BillingProviderResult>;
  restorePurchases: () => Promise<BillingProviderResult>;
  openManageSubscription: () => Promise<BillingProviderResult>;
};

