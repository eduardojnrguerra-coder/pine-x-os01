import type { CustomerPortalLink, PaymentSettings, QuoteAcceptance } from "@/src/types/customerPortal";
import type { PublicRequest } from "@/src/types/growth";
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

export function listCustomerPortalLinksRepo(links: CustomerPortalLink[] | undefined) {
  return listLocalRecords(links);
}

export function getCustomerPortalLinkByIdRepo(links: CustomerPortalLink[] | undefined, id: string) {
  return getLocalRecordById(links, id);
}

export function createCustomerPortalLinkRepo(links: CustomerPortalLink[] | undefined, link: CustomerPortalLink, context: RepoContext) {
  return createLocalRecord(links, link, context);
}

export function updateCustomerPortalLinkRepo(links: CustomerPortalLink[] | undefined, id: string, patch: Partial<CustomerPortalLink>, context: RepoContext) {
  return updateLocalRecord(links, id, patch, context);
}

export function removeCustomerPortalLinkRepo(links: CustomerPortalLink[] | undefined, id: string) {
  return removeLocalRecord(links, id);
}

export function markCustomerPortalLinkPendingSync(link: CustomerPortalLink, context: RepoContext) {
  return markPendingSync(link, context);
}

export async function syncCustomerPortalLinkToRemote(link: CustomerPortalLink, cloudMode: boolean) {
  return syncRecordToRemote("customer_portal_links", link, cloudMode);
}

export async function saveCustomerPortalLinkRepo(link: CustomerPortalLink, cloudMode: boolean) {
  return queueAndTrySync("customer_portal_links", link, cloudMode);
}

export function listPublicRequestsRepo(requests: PublicRequest[] | undefined) {
  return listLocalRecords(requests);
}

export function updatePublicRequestRepo(requests: PublicRequest[] | undefined, id: string, patch: Partial<PublicRequest>) {
  return (requests ?? []).map((request) => request.id === id ? { ...request, ...patch, updatedAt: new Date().toISOString() } : request);
}

export async function savePublicRequestRepo(request: PublicRequest, cloudMode: boolean) {
  return queueAndTrySync("public_requests", request, cloudMode);
}

export function listQuoteAcceptancesRepo(acceptances: QuoteAcceptance[] | undefined) {
  return listLocalRecords(acceptances);
}

export async function saveQuoteAcceptanceRepo(acceptance: QuoteAcceptance, cloudMode: boolean) {
  return queueAndTrySync("quote_acceptances", acceptance, cloudMode);
}

export async function savePaymentSettingsRepo(settings: PaymentSettings, cloudMode: boolean) {
  return queueAndTrySync("payment_settings", settings, cloudMode);
}
