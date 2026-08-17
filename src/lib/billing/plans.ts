import type { BillingPlanId, UsageLimitName } from "@/src/types/billing";

export type BillingPlan = {
  id: BillingPlanId;
  name: string;
  price: string;
  monthlyPrice: string;
  annualPrice?: string;
  bestFor: string;
  badge?: string;
  unlocks: string[];
  limitsCopy: string[];
  limits: Record<UsageLimitName, number | "unlimited">;
};

export const billingPlans: BillingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: "R0",
    monthlyPrice: "R0",
    bestFor: "Start simple",
    unlocks: ["5 customers", "5 active jobs", "3 quotes/invoices per month", "Basic reminders", "Basic Money Waiting", "Pine X Pocket OS branding"],
    limitsCopy: ["5 customers", "5 active jobs", "3 documents/month", "Demo or limited AI"],
    limits: { customers: 5, jobs: 5, documents: 3, aiMessages: 5, imports: 1, automations: 2, teamMembers: 0 }
  },
  {
    id: "starter",
    name: "Starter",
    price: "R99/month",
    monthlyPrice: "R99/month",
    annualPrice: "R990/year",
    bestFor: "For solo operators who want unlimited daily work",
    badge: "Daily admin",
    unlocks: ["Unlimited customers", "Unlimited jobs", "Unlimited quotes/invoices", "Reminders", "Remove Pocket OS branding", "Business profile", "WhatsApp templates", "Basic export"],
    limitsCopy: ["Unlimited daily work", "Remove branding", "Basic export"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 30, imports: 5, automations: 5, teamMembers: 0 }
  },
  {
    id: "pro",
    name: "Pro",
    price: "R199/month",
    monthlyPrice: "R199/month",
    annualPrice: "R1,990/year",
    bestFor: "For businesses that want AI, automations, reviews and growth tools",
    badge: "AI + automation",
    unlocks: ["Everything in Starter", "AI assistant", "Advanced Money Waiting", "Quote follow-up suggestions", "Overdue invoice reminders", "Custom automation request flow", "Integration request flow", "Advanced exports", "Public business profile", "Review request flow", "Referral system"],
    limitsCopy: ["300 AI messages/month", "Advanced automation suggestions", "Advanced exports"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 300, imports: 50, automations: "unlimited", teamMembers: 0 }
  },
  {
    id: "team",
    name: "Team",
    price: "R399/month",
    monthlyPrice: "R399/month",
    bestFor: "For small teams that need job assignment and shared workflows",
    badge: "Team ready",
    unlocks: ["Everything in Pro", "Up to 3 users", "Team/staff placeholders", "Assign jobs", "Team notifications placeholder", "Staff calendar placeholder"],
    limitsCopy: ["Up to 3 users", "Team placeholders", "1,000 AI messages/month"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 1000, imports: "unlimited", automations: "unlimited", teamMembers: 3 }
  },
  {
    id: "founding_100",
    name: "Founding 100",
    price: "R99/month while subscribed",
    monthlyPrice: "R99/month while subscribed",
    bestFor: "Get Pro for R99/month while subscribed",
    badge: "Founding Member",
    unlocks: ["Same as Pro", "Price locked at R99/month while subscribed", "Founding 100 badge", "Backend max-100 check prepared later"],
    limitsCopy: ["Pro features", "Founding 100 badge", "No fake availability numbers"],
    limits: { customers: "unlimited", jobs: "unlimited", documents: "unlimited", aiMessages: 300, imports: 50, automations: "unlimited", teamMembers: 0 }
  }
];

export function getBillingPlan(planId: BillingPlanId) {
  const canonicalId = planId === "founding100" ? "founding_100" : planId;
  return billingPlans.find((plan) => plan.id === canonicalId) ?? billingPlans[0];
}

export function effectivePlanId(planId: BillingPlanId): BillingPlanId {
  return planId === "founding100" || planId === "founding_100" ? "pro" : planId;
}
