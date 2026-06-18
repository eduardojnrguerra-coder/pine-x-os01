import type { AutomationRequest } from "@/src/types/automationRequests";
import {
  createLocalRecord,
  getLocalRecordById,
  listLocalRecords,
  markPendingSync,
  queueAndTrySync,
  removeLocalRecord,
  syncRecordToRemote,
  updateLocalRecord,
  type RepoContext
} from "@/src/data/repositories/baseRepo";

export function listCustomAutomationRequestsRepo(requests: AutomationRequest[] | undefined) {
  return listLocalRecords(requests);
}

export function getCustomAutomationRequestByIdRepo(requests: AutomationRequest[] | undefined, id: string) {
  return getLocalRecordById(requests, id);
}

export function createCustomAutomationRequestRepo(requests: AutomationRequest[] | undefined, request: AutomationRequest, context: RepoContext) {
  return createLocalRecord(requests, request, context);
}

export function updateCustomAutomationRequestRepo(requests: AutomationRequest[] | undefined, id: string, patch: Partial<AutomationRequest>, context: RepoContext) {
  return updateLocalRecord(requests, id, patch, context);
}

export function removeCustomAutomationRequestRepo(requests: AutomationRequest[] | undefined, id: string) {
  return removeLocalRecord(requests, id);
}

export function markCustomAutomationRequestPendingSync(request: AutomationRequest, context: RepoContext) {
  return markPendingSync(request, context);
}

export async function syncCustomAutomationRequestToRemote(request: AutomationRequest, cloudMode: boolean) {
  return syncRecordToRemote("custom_automation_requests", request, cloudMode);
}

export async function saveCustomAutomationRequestRepo(request: AutomationRequest, cloudMode: boolean) {
  return queueAndTrySync("custom_automation_requests", request, cloudMode);
}
