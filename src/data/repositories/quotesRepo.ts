import type { MoneyDocument } from "@/src/types";
import { queueAndTrySync } from "@/src/data/repositories/baseRepo";

export async function saveQuoteRepo(document: MoneyDocument, cloudMode: boolean) {
  return queueAndTrySync("documents", document, cloudMode);
}

