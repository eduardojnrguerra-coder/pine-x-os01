import type { AutomationRequest } from "@/src/types/automationRequests";
import { queueAndTrySync } from "@/src/data/repositories/baseRepo";

export async function saveCustomAutomationRequestRepo(request: AutomationRequest, cloudMode: boolean) {
  return queueAndTrySync("custom_automation_requests", request, cloudMode);
}

