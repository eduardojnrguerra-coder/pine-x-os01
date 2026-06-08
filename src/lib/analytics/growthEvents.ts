import { trackEvent } from "@/src/lib/analytics/analytics";
import { AnalyticsEventName, AnalyticsPayload } from "@/src/lib/analytics/events";

export type GrowthEventName =
  | "business_card_created"
  | "business_card_shared"
  | "public_request_submitted"
  | "quote_sent"
  | "invoice_sent"
  | "review_request_sent"
  | "referral_link_shared"
  | "referral_signup_started"
  | "automation_request_started"
  | "automation_request_submitted"
  | "first_job_created"
  | "first_invoice_sent"
  | "first_money_waiting_action"
  | "founding_100_joined";

export function trackGrowthEvent(name: GrowthEventName, payload: AnalyticsPayload = {}) {
  return trackEvent(name as AnalyticsEventName, {
    screen: payload.screen,
    status: payload.status,
    plan: payload.plan,
    count: payload.count,
    entityType: payload.entityType ?? "growth",
    source: payload.source
  });
}
