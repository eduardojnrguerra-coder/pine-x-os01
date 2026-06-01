import { Customer, Job } from "@/src/types";
import { ImportClientRow, ImportJobRow, ImportSummary } from "@/src/types/imports";

export function rowsToCustomers(rows: ImportClientRow[]): Array<Omit<Customer, "id">> {
  return rows
    .filter((row) => !row.skipped && !row.needsReview)
    .map((row) => ({
      name: row.customerName || "Unknown customer",
      phone: row.phone,
      whatsapp: row.phone,
      email: row.email ?? "",
      address: row.address ?? "",
      notes: [row.companyName, row.notes, row.tags?.join(", ")].filter(Boolean).join(" - ")
    }));
}

export function rowsToJobs(rows: ImportJobRow[], customers: Customer[]): Array<Omit<Job, "id">> {
  return rows
    .filter((row) => !row.skipped && !row.needsReview)
    .map((row) => {
      const customer = customers.find((item) => item.name.toLowerCase() === row.customerName.toLowerCase());
      return {
        customerId: customer?.id ?? "",
        customerName: row.customerName,
        customerPhone: row.customerPhone,
        title: row.jobTitle || "Imported job",
        description: row.description || row.jobTitle || "Imported job",
        dueDate: row.dueAt || row.scheduledAt || new Date().toISOString(),
        scheduledAt: row.scheduledAt || row.dueAt || new Date().toISOString(),
        dropOffTime: row.dropOffTime,
        estimatedCollectionTime: row.collectionTime,
        price: row.amount ?? 0,
        amount: row.amount ?? 0,
        status: row.status ?? "New",
        notes: row.notes ?? "Imported from list.",
        latestUpdate: row.latestUpdate ?? "Imported from file.",
        activityLog: [{ id: `a-${Date.now()}`, text: "Imported from file", createdAt: new Date().toISOString() }]
      };
    });
}

export function importSummary(clientRows: ImportClientRow[], jobRows: ImportJobRow[]): ImportSummary {
  const allRows = [...clientRows, ...jobRows];
  return {
    clientsImported: clientRows.filter((row) => !row.skipped && !row.needsReview).length,
    jobsImported: jobRows.filter((row) => !row.skipped && !row.needsReview).length,
    skipped: allRows.filter((row) => row.skipped).length,
    needsReview: allRows.filter((row) => row.needsReview).length,
    duplicates: allRows.filter((row) => row.duplicate).length
  };
}
