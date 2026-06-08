import type { Customer } from "@/src/types";
import { queueAndTrySync } from "@/src/data/repositories/baseRepo";

export async function saveCustomerRepo(customer: Customer, cloudMode: boolean) {
  return queueAndTrySync("customers", customer, cloudMode);
}

