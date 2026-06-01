import { Customer } from "@/src/types";
import { ImportClientRow, ImportJobRow } from "@/src/types/imports";

function cleanPhone(value?: string) {
  return value?.replace(/\D/g, "") ?? "";
}

export function validateClientRows(rows: ImportClientRow[], existingCustomers: Customer[]) {
  return rows.map((row) => {
    const phone = cleanPhone(row.phone);
    const duplicate = existingCustomers.some((customer) =>
      (phone && cleanPhone(customer.phone) === phone) ||
      (!!row.customerName && customer.name.toLowerCase() === row.customerName.toLowerCase()) ||
      (!!row.email && customer.email.toLowerCase() === row.email.toLowerCase())
    );
    const needsReview = !row.customerName && !phone;
    return {
      ...row,
      customerName: row.customerName || (phone ? "Unknown customer" : ""),
      duplicate,
      needsReview
    };
  });
}

export function validateJobRows(rows: ImportJobRow[], existingCustomers: Customer[]) {
  return rows.map((row) => ({
    ...row,
    customerName: row.customerName || "Unknown customer",
    jobTitle: row.jobTitle || row.description || "Imported job",
    duplicate: existingCustomers.some((customer) => customer.name.toLowerCase() === row.customerName.toLowerCase()),
    needsReview: !row.jobTitle && !row.description
  }));
}
