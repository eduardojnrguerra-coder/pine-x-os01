import { ImportColumnMap } from "@/src/types/imports";

const aliases: Record<string, string[]> = {
  customerName: ["name", "customer", "client", "client name", "customer name", "contact"],
  phone: ["phone", "mobile", "cell", "tel", "contact number", "number"],
  email: ["email", "email address"],
  address: ["address", "location", "site address"],
  notes: ["notes", "comments", "details"],
  jobTitle: ["job", "task", "work", "job title", "service", "description"],
  scheduledAt: ["date", "job date", "booking date", "scheduled", "appointment"],
  dropOffTime: ["drop off", "drop-off", "arrival", "start time"],
  collectionTime: ["collection", "pickup", "completion", "due time", "finish time"],
  status: ["status", "progress", "stage"],
  amount: ["amount", "price", "total", "quote", "balance"]
};

export function suggestColumnMapping(columns: string[]): ImportColumnMap {
  const map: ImportColumnMap = {};
  columns.forEach((column) => {
    const normalized = column.trim().toLowerCase();
    const match = Object.entries(aliases).find(([, names]) => names.includes(normalized));
    if (match) map[column] = match[0];
  });
  return map;
}
