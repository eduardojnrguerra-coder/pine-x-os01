import { AppState } from "@/src/types";
import { MonthlyUsage } from "@/src/types/billing";

export function currentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function blankUsage(userId: string, businessId?: string): MonthlyUsage {
  return {
    userId,
    businessId,
    monthKey: currentMonthKey(),
    jobsCreated: 0,
    customersCreated: 0,
    documentsCreated: 0,
    aiMessagesUsed: 0,
    importsUsed: 0,
    automationsCreated: 0,
    teamMembersUsed: 0,
    extraAiMessages: 0
  };
}

export function ensureMonthlyUsage(usage: MonthlyUsage | undefined, userId: string, businessId?: string) {
  if (!usage || usage.userId !== userId || usage.businessId !== businessId || usage.monthKey !== currentMonthKey()) {
    return blankUsage(userId, businessId);
  }
  return usage;
}

export function getUsage(state: AppState) {
  return ensureMonthlyUsage(state.monthlyUsage, state.currentUser.id, state.businessId);
}
