import type { BillingPlanId, UsageLimitName } from "@/src/types/billing";

export type BillingPlan = {
  id: BillingPlanId;
  name: string;
  price: string;
  badge?: string;
  unlocks: string[];
  limits: Record<UsageLimitName, number | "unlimited">;
};

export const billingPlans: BillingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: "R0",
    unlocks: ["5 customers", "5 jobs", "3 quotes/invoices per month", "5 demo AI messages", "Basic reminders", "Pine X branding"],
    limits: { customers: 5, jobs: 5, documents: 3, aiMessages: 5, imports: 1, automations: 2, teamMembers: 0 }
  },
  {
    id: "starter",
    name: "Starter",
    price: "R99/month",
    badge: "Daily admin",
    unlocks: ["Unlimited customers", "Unlimited jobs", "Unlimited quotes/invoices", "Reminders", "Basic calendar", "Remove Pine X branding", "30 AI messages"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 30, imports: 5, automations: 5, teamMembers: 0 }
  },
  {
    id: "pro",
    name: "Pro",
    price: "R199/month",
    badge: "AI + automation",
    unlocks: ["Everything in Starter", "300 AI messages", "AI assistant", "AI job creation", "Quote follow-up assistant", "Overdue invoice reminders", "Smart automations", "Import assistant", "VAT/tax invoices", "Business health summary"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 300, imports: 50, automations: "unlimited", teamMembers: 0 }
  },
  {
    id: "team",
    name: "Team",
    price: "R399/month",
    badge: "Team ready",
    unlocks: ["Everything in Pro", "1,000 AI messages", "Up to 3 users", "Shared jobs", "Assign jobs", "Team/technician view placeholder", "Shared assistant"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 1000, imports: "unlimited", automations: "unlimited", teamMembers: 3 }
  },
  {
    id: "founding100",
    name: "Founding 100",
    price: "R99/month while subscribed",
    badge: "Founding Member",
    unlocks: ["Pro features", "Early access", "Priority feedback", "Setup/import help", "Founding Member badge", "Limited to first 100 businesses"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 300, imports: 50, automations: "unlimited", teamMembers: 0 }
  }
];

export function getBillingPlan(planId: BillingPlanId) {
  return billingPlans.find((plan) => plan.id === planId) ?? billingPlans[0];
}

export function effectivePlanId(planId: BillingPlanId): BillingPlanId {
  return planId === "founding100" ? "pro" : planId;
}
