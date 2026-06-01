import type { BillingPlanId } from "@/src/types/billing";
import type { BillingProvider } from "@/src/lib/billing/billingProvider";

export const mockBillingProvider: BillingProvider = {
  async purchasePlan(planId: BillingPlanId) {
    return {
      ok: true,
      message: `Payments are not live in this beta. Interest in ${planId} has been saved and Pine X will contact you.`
    };
  },
  async restorePurchases() {
    return { ok: true, message: "Restore purchase placeholder. Live purchases are not connected in this beta." };
  },
  async getCurrentSubscription() {
    return undefined;
  },
  async cancelSubscriptionPlaceholder() {
    return { ok: true, message: "Manage subscription placeholder. No real payment is charged in this beta." };
  }
};
