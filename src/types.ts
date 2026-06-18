import { PlanId } from "@/src/config/plans";
import type { AutomationTemplate } from "@/src/types/automations";
import type { AIChatMessage, AIMemoryEntry, AppUser, AssistantStyle, KnowledgeChunk, KnowledgeSource } from "@/src/types/ai";
import type { CalendarSyncSettings, CalendarSyncStatus } from "@/src/types/calendar";
import type { ContactsSyncSettings, ContactSyncStatus } from "@/src/types/contacts";
import type { RememberItem } from "@/src/types/remember";
import type { SetupTask } from "@/src/types/setup";
import type { FoundingAccessRequest, MonthlyUsage, SetupHelpRequest, SubscriptionState, UpgradeInterest } from "@/src/types/billing";
import type { PublicBusinessProfile, PublicRequest, Referral, ReferralInfo, ReviewRequest, ShareEvent } from "@/src/types/growth";
import type { BetaExitSurvey, BetaFeedback, BetaInterviewNote, BetaUser } from "@/src/types/feedback";
import type { AutomationRequest } from "@/src/types/automationRequests";
import type { IntegrationConnection, IntegrationRequest, SyncLog, WebhookEndpoint, WebhookEvent } from "@/src/types/integrations";
import type { AppSyncState, CloudAuthState, RecordSyncStatus } from "@/src/types/sync";
import type { CustomerPortalLink, CustomerPortalSettings, PaymentSettings, QuoteAcceptance } from "@/src/types/customerPortal";
import type { BusinessLogo } from "@/src/types/businessLogo";

export type BusinessType =
  | "Mechanic"
  | "Mobile Mechanic"
  | "Diesel mechanic"
  | "Electrician"
  | "Plumber"
  | "Cleaner"
  | "Cleaning service"
  | "Garden Service"
  | "Landscaping"
  | "Pool service"
  | "Pest control"
  | "Security installer"
  | "Construction / renovations"
  | "Painter"
  | "Handyman"
  | "Solar Installer"
  | "Generator Repair"
  | "Appliance Repair"
  | "HVAC / Aircon"
  | "Salon / Mobile Beauty"
  | "Tutor"
  | "Beauty Service"
  | "Pet groomer"
  | "Interior designer"
  | "Online Seller"
  | "Consultant"
  | "Contractor"
  | "Other";

export type HelpGoal =
  | "Managing jobs"
  | "Sending quotes"
  | "Tracking unpaid invoices"
  | "Following up customers"
  | "Remembering tasks"
  | "Looking more professional";

export type BusinessProfile = {
  businessType?: BusinessType;
  businessName: string;
  ownerName: string;
  phone: string;
  whatsapp: string;
  email: string;
  serviceArea: string;
  country?: string;
  currency?: string;
  businessAddress?: string;
  vatRegistered?: boolean;
  vatNumber?: string;
  bankingDetails?: string;
  paymentLink?: string;
  logoUri?: string;
  businessLogo?: BusinessLogo;
  helpGoals: HelpGoal[];
};

export type Customer = {
  id: string;
  userId?: string;
  businessId?: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  notes: string;
  lastContactedAt?: string;
  followUpDueAt?: string;
  reactivated?: boolean;
  deviceContactId?: string;
  contactSyncEnabled?: boolean;
  lastContactSyncAt?: string;
  contactSyncStatus?: ContactSyncStatus;
  createdAt?: string;
  updatedAt?: string;
  syncStatus?: RecordSyncStatus;
  lastSyncedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export type JobStatus =
  | "New"
  | "Scheduled"
  | "Quoted"
  | "Approved"
  | "In Progress"
  | "Waiting"
  | "Completed"
  | "Invoiced"
  | "Paid"
  | "Cancelled"
  | "Booked"
  | "Vehicle Dropped Off"
  | "Diagnosing"
  | "Waiting for Approval"
  | "Waiting for Parts"
  | "Ready for Collection"
  | "Collected"
  | "On The Way"
  | "On Site"
  | "Testing"
  | "Compliance Check"
  | "Work In Progress";

export type JobChecklistItem = {
  id: string;
  label: string;
  done: boolean;
};

export type JobNote = {
  id: string;
  text: string;
  createdAt: string;
  createdBy: string;
};

export type JobActivityItem = {
  id: string;
  text: string;
  createdAt: string;
};

export type Job = {
  id: string;
  userId?: string;
  businessId?: string;
  customerId: string;
  assetId?: string;
  customerName?: string;
  customerPhone?: string;
  title: string;
  jobType?: string;
  description: string;
  dueDate: string;
  price: number;
  status: JobStatus;
  priority?: "Normal" | "Urgent";
  createdAt?: string;
  updatedAt?: string;
  scheduledAt?: string;
  dropOffTime?: string;
  arrivalTime?: string;
  estimatedCompletionTime?: string;
  estimatedCollectionTime?: string;
  completedAt?: string;
  collectedAt?: string;
  latestUpdate?: string;
  latestUpdateAt?: string;
  latestUpdateBy?: string;
  requirements?: string;
  mileageIn?: string;
  mileageOut?: string;
  customerComplaint?: string;
  diagnosis?: string;
  workRequired?: string;
  partsRequired?: string;
  partsUsed?: string;
  labour?: string;
  technicianNotes?: string;
  customerApprovalStatus?: "Not needed" | "Pending" | "Approved" | "Declined";
  customerApprovalLink?: string;
  quoteApprovalStatus?: "Not sent" | "Sent" | "Approved" | "Declined";
  jobUpdateLink?: string;
  invoicePaymentLink?: string;
  reviewRequestLink?: string;
  checklist?: JobChecklistItem[];
  notes: string;
  internalNotes?: JobNote[];
  photos?: {
    before: string[];
    during: string[];
    after: string[];
  };
  quoteId?: string;
  invoiceId?: string;
  paymentStatus?: "Not invoiced" | "Unpaid" | "Paid";
  amount?: number;
  activityLog?: JobActivityItem[];
  reminderDate?: string;
  calendarEventId?: string;
  calendarSyncEnabled?: boolean;
  lastCalendarSyncAt?: string;
  calendarSyncStatus?: CalendarSyncStatus;
  syncStatus?: RecordSyncStatus;
  lastSyncedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export type Asset = {
  id: string;
  userId?: string;
  businessId?: string;
  customerId: string;
  type: string;
  name: string;
  description?: string;
  identifier?: string;
  make?: string;
  model?: string;
  year?: string;
  serialNumber?: string;
  registrationNumber?: string;
  vin?: string;
  engineNumber?: string;
  mileage?: string;
  address?: string;
  notes?: string;
  serviceHistory?: string;
  createdAt: string;
  updatedAt: string;
};

export type LineItem = {
  description: string;
  quantity: number;
  price: number;
};

export type Quote = {
  id: string;
  userId?: string;
  businessId?: string;
  customerId: string;
  lineItems: LineItem[];
  total: number;
  status: "Draft" | "Sent" | "Accepted" | "Expired";
  lastFollowUpDays: number;
};

export type Invoice = {
  id: string;
  userId?: string;
  businessId?: string;
  customerId: string;
  lineItems: LineItem[];
  total: number;
  status: "Paid" | "Unpaid";
  dueDate: string;
};

export type NotificationPreferences = {
  enabled?: boolean;
  jobReminders: boolean;
  quoteFollowUps: boolean;
  unpaidInvoices: boolean;
  dailySummary: boolean;
  customerFollowUps: boolean;
  recurringServiceReminders?: boolean;
  pushToken?: string;
};

export type DocumentType = "Quote" | "Invoice" | "Tax Invoice";
export type DocumentStatus = "draft" | "sent" | "accepted" | "declined" | "expired" | "unpaid" | "part_paid" | "paid" | "overdue" | "cancelled";
export type PricingMode = "vatInclusive" | "vatExclusive";

export type MoneyDocument = {
  id: string;
  userId?: string;
  businessId?: string;
  type: DocumentType;
  number: string;
  issueDate: string;
  dueDate: string;
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  businessLogoUri?: string;
  vatRegistered: boolean;
  vatNumber?: string;
  pricingMode: PricingMode;
  customerName: string;
  customerAddress: string;
  customerEmail: string;
  customerVatNumber?: string;
  customerId?: string;
  jobId?: string;
  jobTitle?: string;
  paymentLink?: string;
  quoteApprovalLink?: string;
  publicDocumentLink?: string;
  lineItems: Array<LineItem & { discount: number }>;
  subtotal: number;
  vatAmount: number;
  total: number;
  paymentTerms: string;
  bankingDetails: string;
  notes: string;
  status: DocumentStatus;
  pineXBranding: boolean;
  createdAt?: string;
  updatedAt?: string;
  syncStatus?: RecordSyncStatus;
  lastSyncedAt?: string;
  localUpdatedAt?: string;
  remoteUpdatedAt?: string;
};

export type AppState = {
  auth: CloudAuthState;
  sync: AppSyncState;
  onboardingComplete: boolean;
  currentPlan: PlanId;
  subscription: SubscriptionState;
  monthlyUsage: MonthlyUsage;
  upgradeInterests: UpgradeInterest[];
  foundingRequests: FoundingAccessRequest[];
  setupHelpRequests: SetupHelpRequest[];
  referralInfo?: ReferralInfo;
  publicBusinessProfile: PublicBusinessProfile;
  publicRequests: PublicRequest[];
  customerPortalSettings: CustomerPortalSettings;
  customerPortalLinks: CustomerPortalLink[];
  quoteAcceptances: QuoteAcceptance[];
  paymentSettings: PaymentSettings;
  referrals: Referral[];
  reviewRequests: ReviewRequest[];
  shareEvents: ShareEvent[];
  betaUser?: BetaUser;
  betaFeedback: BetaFeedback[];
  betaExitSurveys: BetaExitSurvey[];
  betaInterviewNotes: BetaInterviewNote[];
  currentUser: AppUser;
  businessId?: string;
  profile: BusinessProfile;
  pendingBusinessLogo?: BusinessLogo;
  assistantStyle: AssistantStyle;
  notifications: NotificationPreferences;
  customers: Customer[];
  assets: Asset[];
  jobs: Job[];
  quotes: Quote[];
  invoices: Invoice[];
  documents: MoneyDocument[];
  automations: AutomationTemplate[];
  setupTasks: SetupTask[];
  serviceTypes: string[];
  contactsSync: ContactsSyncSettings;
  calendarSync: CalendarSyncSettings;
  rememberItems: RememberItem[];
  aiChatMessages: AIChatMessage[];
  aiMemory: AIMemoryEntry[];
  knowledgeSources: KnowledgeSource[];
  knowledgeChunks: KnowledgeChunk[];
  automationRequests: AutomationRequest[];
  integrationConnections: IntegrationConnection[];
  integrationRequests: IntegrationRequest[];
  syncLogs: SyncLog[];
  webhookEndpoints: WebhookEndpoint[];
  webhookEvents: WebhookEvent[];
};

export type SaveStatus = "idle" | "saving" | "saved" | "error";
