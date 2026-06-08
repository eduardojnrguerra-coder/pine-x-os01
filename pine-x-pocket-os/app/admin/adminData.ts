export type AdminRole = "admin" | "support" | "developer" | "billing" | "viewer";

export type AdminActivityLog = {
  id: string;
  adminUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, string | number | boolean>;
  createdAt: string;
};

export type InternalNote = {
  id: string;
  adminUserId: string;
  entityType: string;
  entityId: string;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  business: string;
  plan: "Free" | "Starter" | "Pro" | "Team" | "Founding 100";
  status: "active" | "trialing" | "past_due" | "cancelled";
  joinedDate: string;
  lastActive: string;
  betaTester: boolean;
  founding100: boolean;
};

export type AdminBusiness = {
  id: string;
  businessName: string;
  owner: string;
  industry: string;
  plan: string;
  customersCount: number;
  jobsCount: number;
  invoicesCount: number;
  automationRequests: number;
  createdDate: string;
  status: "active" | "watch" | "paused";
};

export type AutomationStatus = "submitted" | "reviewing" | "quoted" | "deposit_paid" | "in_progress" | "completed" | "declined";

export type AutomationRequest = {
  id: string;
  business: string;
  contactName: string;
  whatsapp: string;
  email: string;
  userInfo: string;
  title: string;
  description: string;
  locationInApp: string;
  currentProcess: string;
  frequency: string;
  urgency: "Just exploring" | "This month" | "This week" | "Urgent";
  budgetRange: string;
  status: AutomationStatus;
  createdDate: string;
  estimatedPrice: string;
  quoteStatus: "not_started" | "drafted" | "sent";
  notes: InternalNote[];
};

export type IntegrationRequest = {
  id: string;
  provider: string;
  business: string;
  reason: string;
  budget: string;
  urgency: string;
  status: "submitted" | "reviewing" | "planned" | "quoted" | "building" | "completed" | "declined";
};

export type SupportReport = {
  id: string;
  user: string;
  business: string;
  screen: string;
  issueType: string;
  urgency: string;
  message: string;
  appVersion: string;
  deviceInfo: string;
  safeErrorContext: string;
  status: "new" | "investigating" | "waiting_on_user" | "fixed" | "closed";
  createdDate: string;
};

export type BetaUser = {
  id: string;
  userId: string;
  businessId: string;
  userName: string;
  businessName: string;
  industry: string;
  inviteCode: string;
  status: "invited" | "active" | "completed" | "removed";
  checklistComplete: number;
  checklistTotal: number;
  feedbackCount: number;
  lastActiveAt: string;
  plan: string;
  founding100: boolean;
  contacted: boolean;
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type BetaInterviewNote = {
  id: string;
  userId: string;
  businessId: string;
  adminUserId: string;
  whatTheyLiked: string;
  whatConfusedThem: string;
  whatTheyWouldPayFor: string;
  missingFeature: string;
  riskOfChurn: "low" | "medium" | "high";
  nextAction: string;
  createdAt: string;
};

export const adminSession = {
  id: "admin-demo-user",
  name: "Pine X Admin",
  role: "admin" as AdminRole,
  isAdmin: true
};

export const users: AdminUser[] = [
  { id: "u-001", name: "Eddy Demo", email: "eddy@example.com", phone: "+27 82 000 0000", business: "Eddy Auto Care", plan: "Founding 100", status: "active", joinedDate: "2026-05-12", lastActive: "Today", betaTester: true, founding100: true },
  { id: "u-002", name: "Naledi Mokoena", email: "naledi@example.com", phone: "+27 71 123 4567", business: "Naledi Plumbing", plan: "Pro", status: "active", joinedDate: "2026-05-18", lastActive: "Yesterday", betaTester: false, founding100: false },
  { id: "u-003", name: "Ronald Jacobs", email: "ronald@example.com", phone: "+27 83 456 1111", business: "RJ Electrical", plan: "Starter", status: "trialing", joinedDate: "2026-05-22", lastActive: "2 days ago", betaTester: true, founding100: false }
];

export const businesses: AdminBusiness[] = [
  { id: "b-001", businessName: "Eddy Auto Care", owner: "Eddy Demo", industry: "Mechanic", plan: "Founding 100", customersCount: 42, jobsCount: 18, invoicesCount: 12, automationRequests: 2, createdDate: "2026-05-12", status: "active" },
  { id: "b-002", businessName: "Naledi Plumbing", owner: "Naledi Mokoena", industry: "Plumber", plan: "Pro", customersCount: 31, jobsCount: 9, invoicesCount: 7, automationRequests: 1, createdDate: "2026-05-18", status: "active" },
  { id: "b-003", businessName: "RJ Electrical", owner: "Ronald Jacobs", industry: "Electrician", plan: "Starter", customersCount: 11, jobsCount: 5, invoicesCount: 2, automationRequests: 0, createdDate: "2026-05-22", status: "watch" }
];

export const automationRequests: AutomationRequest[] = [
  {
    id: "ar-001",
    business: "Eddy Auto Care",
    contactName: "Eddy Demo",
    whatsapp: "+27 82 000 0000",
    email: "eddy@example.com",
    userInfo: "Founding 100 user, mechanic workflow",
    title: "Automatic service reminders",
    description: "Remind customers every 6 months to book their next vehicle service.",
    locationInApp: "Job detail",
    currentProcess: "Manual WhatsApp messages from a paper diary.",
    frequency: "Daily checks, reminders weekly",
    urgency: "This month",
    budgetRange: "R2,500 - R5,000",
    status: "submitted",
    createdDate: "2026-06-01",
    estimatedPrice: "R3,500",
    quoteStatus: "not_started",
    notes: [{ id: "note-001", adminUserId: "admin-demo-user", entityType: "automation_request", entityId: "ar-001", note: "Good quick automation candidate. Needs reminder rules and WhatsApp copy.", createdAt: "2026-06-01", updatedAt: "2026-06-01" }]
  },
  {
    id: "ar-002",
    business: "Naledi Plumbing",
    contactName: "Naledi Mokoena",
    whatsapp: "+27 71 123 4567",
    email: "naledi@example.com",
    userInfo: "Pro user, plumbing workflow",
    title: "Overdue invoice reminders",
    description: "Send payment reminders when invoices are 3 and 7 days overdue.",
    locationInApp: "Invoices",
    currentProcess: "Checks bank account manually and sends WhatsApp reminders.",
    frequency: "Weekly",
    urgency: "This week",
    budgetRange: "R5,000 - R10,000",
    status: "reviewing",
    createdDate: "2026-06-02",
    estimatedPrice: "R5,500",
    quoteStatus: "drafted",
    notes: []
  }
];

export const integrationRequests: IntegrationRequest[] = [
  { id: "ir-001", provider: "Xero", business: "Eddy Auto Care", reason: "Sync paid invoices to accountant", budget: "R5,000 - R10,000", urgency: "This month", status: "reviewing" },
  { id: "ir-002", provider: "WhatsApp Business API", business: "Naledi Plumbing", reason: "Automated job updates and overdue invoice reminders", budget: "R10,000+", urgency: "This week", status: "planned" },
  { id: "ir-003", provider: "Google Calendar", business: "RJ Electrical", reason: "Sync jobs to technician calendar", budget: "Not sure yet", urgency: "Just exploring", status: "submitted" }
];

export const supportReports: SupportReport[] = [
  { id: "sr-001", user: "Eddy Demo", business: "Eddy Auto Care", screen: "Documents", issueType: "Invoice preview", urgency: "Payment/invoice problem", message: "Invoice preview total looked wrong after discount.", appVersion: "1.0.0", deviceInfo: "Android placeholder", safeErrorContext: "document_total_check_failed", status: "new", createdDate: "2026-06-01" },
  { id: "sr-002", user: "Naledi Mokoena", business: "Naledi Plumbing", screen: "AI Assistant", issueType: "AI unavailable", urgency: "Small issue", message: "AI status showed unavailable during gateway test.", appVersion: "1.0.0", deviceInfo: "iOS placeholder", safeErrorContext: "gateway_unreachable", status: "investigating", createdDate: "2026-06-02" }
];

export const betaUsers: BetaUser[] = [
  { id: "beta-001", userId: "user-001", businessId: "biz-001", userName: "Eddy Demo", businessName: "Eddy Auto Care", industry: "Mechanic", inviteCode: "POCKET-BETA", status: "active", checklistComplete: 7, checklistTotal: 10, feedbackCount: 3, lastActiveAt: "2026-06-04", plan: "Founding 100", founding100: true, contacted: true, joinedAt: "2026-05-28", createdAt: "2026-05-28", updatedAt: "2026-06-04" },
  { id: "beta-002", userId: "user-002", businessId: "biz-002", userName: "Naledi Mokoena", businessName: "Naledi Plumbing", industry: "Plumber", inviteCode: "POCKET-BETA", status: "completed", checklistComplete: 10, checklistTotal: 10, feedbackCount: 5, lastActiveAt: "2026-06-05", plan: "Pro", founding100: false, contacted: false, joinedAt: "2026-05-30", createdAt: "2026-05-30", updatedAt: "2026-06-05" },
  { id: "beta-003", userId: "user-003", businessId: "biz-003", userName: "Ronald Jacobs", businessName: "RJ Electrical", industry: "Electrician", inviteCode: "RJ-BETA", status: "invited", checklistComplete: 0, checklistTotal: 10, feedbackCount: 0, lastActiveAt: "Not active yet", plan: "Starter", founding100: false, contacted: false, joinedAt: "Pending", createdAt: "2026-06-03", updatedAt: "2026-06-03" }
];

export const betaInterviewNotes: BetaInterviewNote[] = [
  { id: "bin-001", userId: "user-001", businessId: "biz-001", adminUserId: "admin-demo-user", whatTheyLiked: "Fast job creation and Money Waiting.", whatConfusedThem: "Invoice setup wording.", whatTheyWouldPayFor: "Automated WhatsApp service reminders.", missingFeature: "Photo upload on job card.", riskOfChurn: "medium", nextAction: "Call Eddy after invoice flow retest.", createdAt: "2026-06-04" }
];

export const publicProfiles = [
  { id: "pbp-001", business: "Eddy Auto Care", slug: "eddy-auto-care", published: true, plan: "Founding 100", brandingEnabled: false, createdDate: "2026-05-12" },
  { id: "pbp-002", business: "Naledi Plumbing", slug: "naledi-plumbing", published: true, plan: "Pro", brandingEnabled: false, createdDate: "2026-05-18" },
  { id: "pbp-003", business: "RJ Electrical", slug: "rj-electrical", published: false, plan: "Starter", brandingEnabled: false, createdDate: "2026-05-22" }
];

export const safeErrors = [
  { id: "err-001", date: "2026-06-01", screen: "AI Status", severity: "warning", user: "Eddy Demo", business: "Eddy Auto Care", summary: "Gateway status timeout", reviewed: false },
  { id: "err-002", date: "2026-06-02", screen: "Documents", severity: "medium", user: "Naledi Mokoena", business: "Naledi Plumbing", summary: "PDF placeholder action unavailable", reviewed: true },
  { id: "err-003", date: "2026-06-03", screen: "Sync", severity: "low", user: "Ronald Jacobs", business: "RJ Electrical", summary: "Pending sync retry queued", reviewed: false }
];

export const recentActivity = [
  "New user signed up: Ronald Jacobs",
  "Automation request submitted: Automatic service reminders",
  "Support report submitted: invoice preview total",
  "User upgraded: Naledi Plumbing to Pro",
  "AI error detected: gateway timeout"
];

export const adminSettings = [
  { label: "Support email", value: "hello@pinexsystems.co.za" },
  { label: "WhatsApp contact link", value: "Not configured" },
  { label: "Founding 100 enabled", value: "Yes" },
  { label: "Maintenance mode", value: "Off" },
  { label: "AI enabled", value: "Yes" },
  { label: "Custom automation requests enabled", value: "Yes" },
  { label: "Referrals enabled", value: "Yes" },
  { label: "Public profiles enabled", value: "Yes" }
];

export function hasAdminAccess() {
  return adminSession.isAdmin && ["admin", "support", "developer", "billing", "viewer"].includes(adminSession.role);
}

export function quoteDraft(request: AutomationRequest) {
  return [
    `Hi ${request.contactName}, thanks for sending your automation request for ${request.business}.`,
    "",
    `Based on your request, "${request.title}", Pine X Systems can prepare a setup plan for this workflow.`,
    "",
    `Estimated starting range: ${request.estimatedPrice || request.budgetRange}.`,
    "Quick automations start from R2,500 once-off. Custom integrations start from R5,000 once-off. Full custom systems start from R10,000+.",
    "",
    "Next step: we confirm the exact workflow, quote the setup, and then begin after approval/payment terms are agreed."
  ].join("\n");
}

export function whatsAppReply(request: AutomationRequest) {
  return [
    `Hi ${request.contactName}, Pine X Systems has received your Pocket OS automation request: ${request.title}.`,
    "We’ll review your current process and send the best setup option and pricing.",
    `Budget range noted: ${request.budgetRange}. Urgency: ${request.urgency}.`
  ].join("\n");
}
