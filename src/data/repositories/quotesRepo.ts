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

export function listQuotesRepo(documents: MoneyDocument[] | undefined) {
  return listLocalRecords(documents).filter((document) => document.type === "Quote");
}

export function getQuoteByIdRepo(documents: MoneyDocument[] | undefined, id: string) {
  const document = getLocalRecordById(documents, id);
  return document?.type === "Quote" ? document : undefined;
}

export function createQuoteRepo(documents: MoneyDocument[] | undefined, document: MoneyDocument, context: RepoContext) {
  return createLocalRecord(documents, document, context);
}

export function updateQuoteRepo(documents: MoneyDocument[] | undefined, id: string, patch: Partial<MoneyDocument>, context: RepoContext) {
  return updateLocalRecord(documents, id, patch, context);
}

export function removeQuoteRepo(documents: MoneyDocument[] | undefined, id: string) {
  return removeLocalRecord(documents, id);
}

export function markQuotePendingSync(document: MoneyDocument, context: RepoContext) {
  return markPendingSync(document, context);
}

export async function syncQuoteToRemote(document: MoneyDocument, cloudMode: boolean) {
  return syncRecordToRemote("documents", document, cloudMode);
}

export async function saveQuoteRepo(document: MoneyDocument, cloudMode: boolean) {
  return queueAndTrySync("documents", document, cloudMode);
}
