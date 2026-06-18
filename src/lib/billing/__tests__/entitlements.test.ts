import { initialState } from "@/src/data/mockData";
import { getEntitlementsForState, hasEntitlement } from "@/src/lib/billing/entitlements";
import type { AppState } from "@/src/types";

function appState(plan: AppState["currentPlan"]): AppState {
  const state = JSON.parse(JSON.stringify(initialState)) as AppState;
  state.currentPlan = plan;
  state.subscription = {
    ...state.subscription,
    planId: plan,
    status: plan === "free" ? "free" : "active"
  };
  return state;
}

describe("billing entitlements", () => {
  it("keeps Free limited but able to request custom automation", () => {
    const entitlements = getEntitlementsForState(appState("free"));

    expect(entitlements.canCreateUnlimitedCustomers).toBe(false);
    expect(entitlements.canCreateUnlimitedJobs).toBe(false);
    expect(entitlements.canUseAI).toBe(false);
    expect(entitlements.canRequestCustomAutomation).toBe(true);
  });

  it("allows Pro AI, automations, reviews, and advanced money waiting", () => {
    const state = appState("pro");

    expect(hasEntitlement(state, "canUseAI")).toBe(true);
    expect(hasEntitlement(state, "canUseAdvancedAutomations")).toBe(true);
    expect(hasEntitlement(state, "canUseReviewRequests")).toBe(true);
    expect(hasEntitlement(state, "canUseAdvancedMoneyWaiting")).toBe(true);
  });
});
