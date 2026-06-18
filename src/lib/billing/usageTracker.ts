import { AppState } from "@/src/types";
import { MonthlyUsage } from "@/src/types/billing";

export function currentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function currentWeekKey(date = new Date()) {
  const start = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = start.getUTCDay() || 7;
  start.setUTCDate(start.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(start.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((start.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${start.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function blankUsage(userId: string, businessId?: string): MonthlyUsage {
  const month = currentMonthKey();
  const week = currentWeekKey();
  const now = new Date().toISOString();
  return {
    id: `usage-${userId}-${businessId ?? "no-business"}-${month}`,
    userId,
    businessId,
    monthKey: month,
    month,
    aiWeekKey: week,
    jobsCreated: 0,
    customersCreated: 0,
    documentsCreated: 0,
    aiMessagesUsed: 0,
    importsUsed: 0,
    automationsCreated: 0,
    teamMembersUsed: 0,
    extraAiMessages: 0,
    createdAt: now,
    updatedAt: now
  };
}

export function ensureMonthlyUsage(usage: MonthlyUsage | undefined, userId: string, businessId?: string) {
  if (!usage || usage.userId !== userId || usage.businessId !== businessId || usage.monthKey !== currentMonthKey()) {
    return blankUsage(userId, businessId);
  }
  const fallback = blankUsage(userId, businessId);
  const aiWeekKey = currentWeekKey();
  const shouldResetAiUsage = usage.aiWeekKey !== aiWeekKey;
  return {
    ...fallback,
    ...usage,
    id: usage.id ?? fallback.id,
    month: usage.month ?? usage.monthKey,
    aiWeekKey,
    aiMessagesUsed: shouldResetAiUsage ? 0 : usage.aiMessagesUsed ?? 0,
    createdAt: usage.createdAt ?? fallback.createdAt,
    updatedAt: usage.updatedAt ?? usage.createdAt ?? fallback.updatedAt
  };
}

export function getUsage(state: AppState) {
  return ensureMonthlyUsage(state.monthlyUsage, state.currentUser.id, state.businessId);
}
