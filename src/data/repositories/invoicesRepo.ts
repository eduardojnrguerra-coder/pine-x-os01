import type { MoneyDocument } from "@/src/types";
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

export function listInvoicesRepo(documents: MoneyDocument[] | undefined) {
  return listLocalRecords(documents).filter((document) => document.type === "Invoice" || document.type === "Tax Invoice");
}

export function getInvoiceByIdRepo(documents: MoneyDocument[] | undefined, id: string) {
  const document = getLocalRecordById(documents, id);
  return document?.type === "Invoice" || document?.type === "Tax Invoice" ? document : undefined;
}

export function createInvoiceRepo(documents: MoneyDocument[] | undefined, document: MoneyDocument, context: RepoContext) {
  return createLocalRecord(documents, document, context);
}

export function updateInvoiceRepo(documents: MoneyDocument[] | undefined, id: string, patch: Partial<MoneyDocument>, context: RepoContext) {
  return updateLocalRecord(documents, id, patch, context);
}

export function removeInvoiceRepo(documents: MoneyDocument[] | undefined, id: string) {
  return removeLocalRecord(documents, id);
}

export function markInvoicePendingSync(document: MoneyDocument, context: RepoContext) {
  return markPendingSync(document, context);
}

export async function syncInvoiceToRemote(document: MoneyDocument, cloudMode: boolean) {
  return syncRecordToRemote("documents", document, cloudMode);
}

export async function saveInvoiceRepo(document: MoneyDocument, cloudMode: boolean) {
  return queueAndTrySync("documents", document, cloudMode);
}
