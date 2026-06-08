import { AppState } from "@/src/types";
import type { BillingFeature, BillingPlanId, UsageLimitName } from "@/src/types/billing";
import { effectivePlanId, getBillingPlan } from "@/src/lib/billing/plans";
import { getEffectivePlanForAccess, hasEntitlement } from "@/src/lib/billing/entitlements";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { getUsage } from "@/src/lib/billing/usageTracker";

const rank: Record<BillingPlanId, number> = { free: 0, starter: 1, pro: 2, founding100: 2, founding_100: 2, team: 3 };

export function getPlanLimit(planId: BillingPlanId, limitName: UsageLimitName) {
  return getBillingPlan(planId).limits[limitName];
}

function planAtLeast(planId: BillingPlanId, minimum: BillingPlanId) {
  return rank[effectivePlanId(planId)] >= rank[effectivePlanId(minimum)];
}

function usedFor(state: AppState, limitName: UsageLimitName) {
  const usage = getUsage(state);
  if (limitName === "customers") return Math.max(state.customers.length, usage.customersCreated);
  if (limitName === "jobs") return Math.max(state.jobs.filter((job) => !["Completed", "Invoiced", "Paid", "Cancelled", "Collected"].includes(job.status)).length, usage.jobsCreated);
  if (limitName === "documents") return usage.documentsCreated;
  if (limitName === "aiMessages") return usage.aiMessagesUsed;
  if (limitName === "imports") return usage.importsUsed;
  if (limitName === "automations") return usage.automationsCreated;
  return usage.teamMembersUsed;
}

function limitCheck(state: AppState, limitName: UsageLimitName, upgradeTo: BillingPlanId, reason: string) {
  if (state.subscription?.simulatedLimitReached) return { allowed: false, reason };
  const accessPlan = getEffectivePlanForAccess(state);
  const limit = getPlanLimit(accessPlan, limitName);
  if (limit === "unlimited") return { allowed: true, reason: "" };
  const allowed = usedFor(state, limitName) < limit;
  if (!allowed) {
    trackSafeEvent("usage_limit_reached", { screen: "billing_limit", plan: state.currentPlan, entityType: limitName === "customers" ? "customer" : limitName === "jobs" ? "job" : "invoice" }).catch(() => undefined);
  }
  return allowed ? { allowed: true, reason: "" } : { allowed: false, reason };
}

export function canCreateCustomer(state: AppState) {
  return limitCheck(state, "customers", "starter", "You've reached the Free plan customer limit. Upgrade to Starter to manage unlimited customers.");
}

export function canCreateJob(state: AppState) {
  return limitCheck(state, "jobs", "starter", "You've reached the Free plan job limit. Upgrade to Starter to manage unlimited jobs.");
}

export function canCreateDocument(state: AppState) {
  return limitCheck(state, "documents", "starter", "You've reached the Free plan quote/invoice limit. Upgrade to Starter for unlimited quotes and invoices.");
}

export function canUseAI(state: AppState, taskType = "assistant") {
  const usage = getUsage(state);
  const baseLimit = getPlanLimit(getEffectivePlanForAccess(state), "aiMessages");
  const limit = baseLimit === "unlimited" ? 1000 : baseLimit + usage.extraAiMessages;
  if (state.subscription?.simulatedLimitReached) {
    trackSafeEvent("usage_limit_reached", { screen: "ai_limit", plan: state.currentPlan, entityType: "assistant" }).catch(() => undefined);
    return { allowed: false, reason: "You've used your AI messages for this month. Upgrade to Pro or add an AI pack." };
  }
  if (usage.aiMessagesUsed >= limit) {
    trackSafeEvent("usage_limit_reached", { screen: "ai_limit", plan: state.currentPlan, entityType: "assistant" }).catch(() => undefined);
    return { allowed: false, reason: "You've used your AI messages for this month. Upgrade to Pro or add an AI pack." };
  }
  if ((taskType === "ai_job_creation" || taskType === "business_actions") && !hasEntitlement(state, "canUseAI")) {
    trackSafeEvent("usage_limit_reached", { screen: "ai_feature_gate", plan: state.currentPlan, entityType: "assistant" }).catch(() => undefined);
    return { allowed: false, reason: "This is a Pro AI feature. Upgrade to unlock AI job creation, follow-ups and business actions." };
  }
  return { allowed: true, reason: "" };
}

export function canUseAutomation(state: AppState) {
  if (hasEntitlement(state, "canUseAdvancedAutomations")) return { allowed: true, reason: "" };
  return { allowed: false, reason: "Upgrade to Pro to follow up quotes, chase unpaid invoices, use AI, and unlock automations." };
}

export function canUseImportAssistant(state: AppState) {
  if (hasEntitlement(state, "canUseAI")) return { allowed: true, reason: "" };
  return { allowed: false, reason: "AI import cleanup is a Pro feature. Free can still preview and import up to 10 rows safely." };
}

export function canUseTeamFeatures(state: AppState) {
  if (hasEntitlement(state, "canInviteTeam")) return { allowed: true, reason: "" };
  return { allowed: false, reason: "Team features are available on the Team plan for up to 3 users." };
}

export function canRemoveBranding(state: AppState) {
  return hasEntitlement(state, "canRemoveBranding");
}

export function getUpgradeReason(feature: BillingFeature) {
  const reasons: Record<BillingFeature, string> = {
    customers: "Upgrade to Starter to manage unlimited customers.",
    jobs: "Upgrade to Starter to manage unlimited jobs.",
    documents: "Upgrade to Starter for unlimited quotes and invoices.",
    ai: "Upgrade to Pro to unlock AI job creation, follow-ups and business actions.",
    automations: "Upgrade to Pro to follow up quotes, chase unpaid invoices, use AI, and unlock automations.",
    imports: "Upgrade to Pro for AI-assisted import cleanup and larger imports.",
    team: "Upgrade to Team for shared jobs and team/technician views.",
    branding: "Upgrade to Starter to remove Pine X branding from documents.",
    vat: "Upgrade to Pro for VAT/tax invoice mode."
  };
  return reasons[feature];
}
