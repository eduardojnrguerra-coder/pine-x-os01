import { AppState } from "@/src/types";
import { searchRememberBook } from "@/src/lib/ai/rememberSearch";

export type SearchGroup = "Customers" | "Assets" | "Jobs" | "Money" | "Remember Book" | "Calendar";

export type GlobalSearchResult = {
  id: string;
  group: SearchGroup;
  title: string;
  subtitle: string;
  route?: string;
};

function includes(text: string, query: string) {
  return text.toLowerCase().includes(query.toLowerCase());
}

function scoped<T extends { userId?: string; businessId?: string }>(items: T[], state: AppState) {
  return items.filter((item) => item.userId === state.currentUser.id && (!state.businessId || item.businessId === state.businessId));
}

export function globalSearch(query: string, state: AppState): GlobalSearchResult[] {
  const clean = query.trim();
  if (!clean) return [];
  const results: GlobalSearchResult[] = [];
  const customers = scoped(state.customers, state);
  const assets = scoped(state.assets ?? [], state);
  const jobs = scoped(state.jobs, state);
  const documents = scoped(state.documents ?? [], state);

  customers.forEach((customer) => {
    if (includes([customer.name, customer.phone, customer.email, customer.address, customer.notes].join(" "), clean)) {
      results.push({ id: customer.id, group: "Customers", title: customer.name, subtitle: customer.phone || customer.address || "Customer", route: `/customers/${customer.id}` });
    }
  });

  assets.forEach((asset) => {
    if (includes([asset.name, asset.make, asset.model, asset.registrationNumber, asset.serialNumber, asset.notes, asset.serviceHistory].join(" "), clean)) {
      const customer = customers.find((item) => item.id === asset.customerId);
      results.push({ id: asset.id, group: "Assets", title: asset.name, subtitle: [asset.type, customer?.name].filter(Boolean).join(" - "), route: `/customers/${asset.customerId}` });
    }
  });

  jobs.forEach((job) => {
    const asset = assets.find((item) => item.id === job.assetId);
    if (includes([job.title, job.customerName, job.status, job.description, job.partsUsed, job.customerComplaint, job.diagnosis, asset?.name].join(" "), clean)) {
      results.push({ id: job.id, group: "Jobs", title: job.title, subtitle: `${job.status} - ${job.customerName ?? "Customer"}`, route: `/jobs/${job.id}` });
    }
  });

  documents.forEach((document) => {
    const haystack = [document.number, document.customerName, document.status, document.total, ...document.lineItems.map((item) => item.description)].join(" ");
    if (includes(haystack, clean) || (clean.toLowerCase().includes("unpaid") && document.status !== "paid")) {
      results.push({ id: document.id, group: "Money", title: `${document.type} ${document.number}`, subtitle: `${document.customerName} - ${document.status}`, route: `/documents/${document.id}` });
    }
  });

  searchRememberBook(clean, scoped(state.rememberItems ?? [], state), customers).slice(0, 8).forEach((item) => {
    results.push({ id: item.id, group: "Remember Book", title: item.title, subtitle: item.description || item.type.replace("_", " "), route: "/remember" });
  });

  jobs.filter((job) => job.scheduledAt || job.dueDate).forEach((job) => {
    if (includes([job.title, job.customerName, job.status, job.scheduledAt, job.dueDate].join(" "), clean) || clean.toLowerCase().includes("tomorrow")) {
      results.push({ id: `calendar-${job.id}`, group: "Calendar", title: job.title, subtitle: job.scheduledAt ?? job.dueDate, route: `/jobs/${job.id}` });
    }
  });

  return results;
}
