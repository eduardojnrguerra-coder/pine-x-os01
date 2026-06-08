import { Badge } from "@/src/components/Badge";
import { getBillingPlan } from "@/src/lib/billing/plans";
import type { BillingPlanId, SubscriptionStatus } from "@/src/types/billing";

export function PlanBadge({ planId, status, compact = false }: { planId: BillingPlanId; status?: SubscriptionStatus; compact?: boolean }) {
  const plan = getBillingPlan(planId);
  const isFounding = planId === "founding100" || planId === "founding_100";
  const label = compact ? plan.name : `${plan.name}${status ? ` - ${status}` : ""}`;
  return <Badge label={isFounding ? "Founding 100" : label} tone={isFounding ? "success" : planId === "free" ? "neutral" : "success"} />;
}

