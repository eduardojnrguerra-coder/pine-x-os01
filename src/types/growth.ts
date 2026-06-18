export type ReferralInfo = {
  referralCode?: string;
  referralLink?: string;
  referredBy?: string;
  referredUsers?: Referral[];
  referralStatus?: ReferralStatus;
  rewardEarned?: boolean;
  source?: string;
  campaign?: string;
  industry?: string;
  createdAt?: string;
};

export type PublicBusinessProfile = {
  id: string;
  userId?: string;
  businessId?: string;
  slug: string;
  businessName: string;
  logoUri?: string;
  description: string;
  services: string[];
  areaServed: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  reviewLink: string;
  isPublished: boolean;
  brandingEnabled: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PublicRequestStatus = "new" | "reviewing" | "converted_to_job" | "converted_to_quote" | "closed";

export type PublicRequest = {
  id: string;
  userId?: string;
  businessId?: string;
  customerName: string;
  customerPhone: string;
  serviceNeeded: string;
  address: string;
  preferredDate: string;
  message: string;
  photoPlaceholder?: string;
  status: PublicRequestStatus;
  createdAt: string;
  updatedAt?: string;
};

export type ReferralStatus = "clicked" | "signed_up" | "trial_started" | "paid" | "rewarded";
export type ReferralRewardStatus = "pending" | "earned" | "redeemed";

export type Referral = {
  id: string;
  userId?: string;
  businessId?: string;
  referralCode: string;
  referralLink: string;
  referredBy?: string;
  referredUserId?: string;
  status: ReferralStatus;
  rewardStatus: ReferralRewardStatus;
  createdAt: string;
  updatedAt: string;
};

export type ReviewRequest = {
  id: string;
  userId?: string;
  businessId?: string;
  customerId?: string;
  jobId?: string;
  channel: "whatsapp" | "copy" | "saved";
  message: string;
  status: "draft" | "sent" | "saved";
  sentAt?: string;
  createdAt: string;
};

export type ShareEvent = {
  id: string;
  userId?: string;
  businessId?: string;
  type: "business_card" | "booking_link" | "review_request" | "referral_link" | "testimonial_card" | "document";
  target: string;
  channel: "whatsapp" | "facebook" | "share_sheet" | "copy" | "email";
  createdAt: string;
};
