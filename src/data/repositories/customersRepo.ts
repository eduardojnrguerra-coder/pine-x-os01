import type { Customer } from "@/src/types";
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

export function listCustomersRepo(customers: Customer[] | undefined) {
  return listLocalRecords(customers);
}

export function getCustomerByIdRepo(customers: Customer[] | undefined, id: string) {
  return getLocalRecordById(customers, id);
}

export function createCustomerRepo(customers: Customer[] | undefined, customer: Customer, context: RepoContext) {
  return createLocalRecord(customers, customer, context);
}

export function updateCustomerRepo(customers: Customer[] | undefined, id: string, patch: Partial<Customer>, context: RepoContext) {
  return updateLocalRecord(customers, id, patch, context);
}

export function removeCustomerRepo(customers: Customer[] | undefined, id: string) {
  return removeLocalRecord(customers, id);
}

export function markCustomerPendingSync(customer: Customer, context: RepoContext) {
  return markPendingSync(customer, context);
}

export async function syncCustomerToRemote(customer: Customer, cloudMode: boolean) {
  return syncRecordToRemote("customers", customer, cloudMode);
}

export async function saveCustomerRepo(customer: Customer, cloudMode: boolean) {
  return queueAndTrySync("customers", customer, cloudMode);
}
