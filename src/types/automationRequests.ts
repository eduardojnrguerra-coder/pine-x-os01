export type AutomationRequestUrgency = "Just exploring" | "This month" | "This week" | "Urgent";

export type AutomationRequestBudgetRange =
  | "R2,500 - R5,000"
  | "R5,000 - R10,000"
  | "R10,000+"
  | "Not sure yet";

export type AutomationRequestStatus =
  | "draft"
  | "submitted"
  | "reviewing"
  | "quoted"
  | "deposit_paid"
  | "in_progress"
  | "completed"
  | "declined";

export type CustomAutomationRequest = {
  id: string;
  userId?: string;
  businessId?: string;
  businessName: string;
  contactName: string;
  email: string;
  whatsapp: string;
  title: string;
  description: string;
  locationInApp: string;
  currentProcess: string;
  frequency: string;
  urgency: AutomationRequestUrgency;
  budgetRange: AutomationRequestBudgetRange;
  attachmentUris: string[];
  status: AutomationRequestStatus;
  estimatedPriceRange: string;
  createdAt: string;
  updatedAt: string;
  syncStatus?: RecordSyncStatus;
  lastSyncedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export type AutomationRequest = CustomAutomationRequest;

export type BusinessAutomationConfig = {
  businessId: string;
  automationType: string;
  rules: Record<string, unknown>;
  status: "draft" | "active" | "paused" | "archived";
  createdBy: string;
  createdAt: string;
};
import type { RecordSyncStatus } from "@/src/types/sync";
