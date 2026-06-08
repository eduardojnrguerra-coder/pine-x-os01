import type { SubscriptionProvider } from "@/src/lib/billing/subscriptionProvider";

export const revenueCatProvider: SubscriptionProvider = {
  async getCurrentSubscription() {
    return undefined;
  },
  async getCustomerInfo() {
    return { provider: "revenuecat", configured: false };
  },
  async purchasePlan() {
    return {
      ok: false,
      message: "RevenueCat is not connected yet. Add public SDK keys later and validate subscriptions on the backend."
    };
  },
  async restorePurchases() {
    return {
      ok: false,
      message: "RevenueCat restore is not connected yet."
    };
  },
  async openManageSubscription() {
    return {
      ok: false,
      message: "Subscription management will open the provider portal after live billing is connected."
    };
  }
};

