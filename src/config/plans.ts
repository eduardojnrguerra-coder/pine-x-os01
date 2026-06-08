export type PlanId = "free" | "starter" | "pro" | "team" | "founding100" | "founding_100";

export type Plan = {
  id: PlanId;
  name: string;
  monthlyPrice: string;
  annualPrice?: string;
  bestFor: string;
  badge?: string;
  limits: string[];
  features: string[];
  outcome: string;
  upgradeCta: string;
};

export const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: "R0/month",
    bestFor: "Trying Pocket OS with real customers",
    badge: "Current plan",
    limits: ["5 customers", "5 jobs", "3 quotes/invoices per month", "Pine X branding on documents"],
    features: ["Basic money dashboard", "Basic reminders", "Customer and job tracking"],
    outcome: "Enough to prove the app helps you remember admin and look more professional.",
    upgradeCta: "Keep Free"
  },
  {
    id: "starter",
    name: "Starter",
    monthlyPrice: "R99/month",
    annualPrice: "R990/year",
    bestFor: "Solo operators ready to run daily admin here",
    badge: "Best first upgrade",
    limits: ["Unlimited customers", "Unlimited jobs", "Unlimited quotes and invoices", "Remove Pine X branding"],
    features: ["Payment tracking", "Push reminders", "Professional quote/invoice workflow"],
    outcome: "Stop hitting limits and keep every customer, job, quote, and invoice in one place.",
    upgradeCta: "Start Starter"
  },
  {
    id: "pro",
    name: "Pine X Pocket OS Pro",
    monthlyPrice: "R199/month",
    annualPrice: "R1,990/year",
    bestFor: "Busy businesses that want a smart admin assistant",
    badge: "14-day trial",
    limits: ["Everything in Starter", "Excel/CSV/Text import assistant", "Daily and weekly business pulse"],
    features: ["Money Recovery Engine", "Do This Next", "Remember Book", "Save suppliers, parts, prices, and job notes. Search later with AI.", "Smart follow-ups", "AI job capture", "Calendar", "WhatsApp message drafts", "Client reactivation", "Completed job to invoice reminders"],
    outcome: "Recover forgotten money, follow up faster, and run daily jobs from your phone.",
    upgradeCta: "Start Pro"
  },
  {
    id: "team",
    name: "Team",
    monthlyPrice: "R399/month",
    annualPrice: "R3,990/year",
    bestFor: "Small teams starting to assign work",
    badge: "Team ready",
    limits: ["Up to 3 users", "Everything in Pro", "Staff reminders placeholder"],
    features: ["Assign jobs placeholder", "Technician view placeholder", "Team dashboard placeholder"],
    outcome: "Prepare for shared work, job assignment, and staff visibility without moving to a custom system yet.",
    upgradeCta: "Choose Team"
  },
  {
    id: "founding_100",
    name: "Founding 100",
    monthlyPrice: "R99/month while subscribed",
    bestFor: "The first 100 businesses helping shape Pocket OS",
    badge: "Founding Member",
    limits: ["Pro features", "Early access", "Priority feedback", "Setup/import help"],
    features: ["Founding Member badge", "300 AI messages/month", "AI assistant", "Smart automations", "Import assistant"],
    outcome: "Get Pro features at the founding price while subscribed.",
    upgradeCta: "Request Founding Access"
  }
];

export const freeLimits = {
  customers: 5,
  jobs: 5,
  documents: 3,
  aiMessages: 5
};

export function getPlan(id: PlanId) {
  const canonicalId = id === "founding100" ? "founding_100" : id;
  return plans.find((plan) => plan.id === canonicalId) ?? plans[0];
}
