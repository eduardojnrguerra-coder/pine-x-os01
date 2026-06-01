import { ImportKind } from "@/src/types/imports";

export function detectImportType(columns: string[], sampleText: string): ImportKind {
  const joined = `${columns.join(" ")} ${sampleText}`.toLowerCase();
  const jobSignals = ["job", "task", "service", "scheduled", "appointment", "status", "amount", "geyser", "repair"];
  const clientSignals = ["customer", "client", "phone", "mobile", "email", "address", "contact"];
  const invoiceSignals = ["invoice", "paid", "unpaid", "balance", "owes"];
  const rememberSignals = ["supplier", "part", "serial", "warranty", "sku", "cost price", "sell price", "unit price", "stock", "product"];
  const jobScore = jobSignals.filter((signal) => joined.includes(signal)).length;
  const clientScore = clientSignals.filter((signal) => joined.includes(signal)).length;
  const invoiceScore = invoiceSignals.filter((signal) => joined.includes(signal)).length;
  const rememberScore = rememberSignals.filter((signal) => joined.includes(signal)).length;
  if (rememberScore > jobScore && rememberScore >= clientScore && rememberScore >= invoiceScore) return "remember";
  if (invoiceScore > jobScore && invoiceScore > clientScore) return "invoices";
  if (jobScore && clientScore) return "mixed";
  if (jobScore > clientScore) return "jobs";
  return "clients";
}
