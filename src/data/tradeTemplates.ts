import { BusinessType, JobStatus } from "@/src/types";
import { businessPacks, getBusinessPack } from "@/src/businessPacks";

type TradeConfig = {
  example: string;
  templates: string[];
  statuses: JobStatus[];
};

const defaultConfig: TradeConfig = {
  example: "General service work",
  templates: ["Repair", "Installation", "Maintenance", "Quote", "Other"],
  statuses: ["New", "In Progress", "Completed", "Paid"]
};

export const tradeConfigs = Object.fromEntries(
  Object.entries(businessPacks).map(([type, pack]) => [
    type,
    {
      example: pack.commonServices.slice(0, 4).join(", ") || pack.name,
      templates: pack.jobTypes,
      statuses: pack.jobStages
    }
  ])
) as Record<BusinessType, TradeConfig>;

export function getTradeConfig(type?: BusinessType) {
  const pack = getBusinessPack(type);
  return type ? tradeConfigs[type] ?? { example: pack.name, templates: pack.jobTypes, statuses: pack.jobStages } : defaultConfig;
}

export function getDueDate(option: "Now" | "Today" | "Tomorrow" | "Pick date") {
  if (option === "Tomorrow") {
    return new Date(Date.now() + 86400000).toISOString();
  }
  return new Date().toISOString();
}
