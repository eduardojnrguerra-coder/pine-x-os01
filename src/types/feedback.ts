export type FeedbackType =
  | "bug"
  | "confusing_screen"
  | "missing_feature"
  | "pricing_feedback"
  | "ai_response_issue"
  | "import_issue"
  | "helped_me"
  | "would_pay"
  | "would_not_use"
  | "other";

export type BetaUserStatus = "invited" | "active" | "completed" | "removed";

export type BetaUser = {
  id: string;
  userId: string;
  businessId?: string;
  inviteCode: string;
  status: BetaUserStatus;
  feedbackCount: number;
  joinedAt?: string;
  lastActiveAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type BetaFeedback = {
  id: string;
  userId: string;
  businessId?: string;
  type: FeedbackType;
  rating?: number;
  whatHappened: string;
  expected?: string;
  whatTryingToDo?: string;
  whatConfusedYou?: string;
  screenName: string;
  importance?: "Small suggestion" | "Confusing" | "Blocks my work" | "Urgent problem";
  canContact?: boolean;
  contact?: string;
  screenshotUri?: string;
  appVersion: string;
  userPlan: string;
  businessType?: string;
  timestamp: string;
};

export type BetaExitSurvey = {
  id: string;
  userId: string;
  businessId?: string;
  helpedManageWork: "Yes" | "A little" | "No";
  mostUseful: "Jobs" | "Customers" | "Quotes" | "Invoices" | "Money Waiting" | "AI" | "WhatsApp sharing" | "Other";
  confusingNotes: string;
  wouldPayR99: "Yes" | "Maybe" | "No";
  wouldRecommend: "Yes" | "Maybe" | "No";
  mustImprove: string;
  createdAt: string;
};

export type BetaInterviewNote = {
  id: string;
  userId: string;
  businessId?: string;
  adminUserId: string;
  whatTheyLiked: string;
  whatConfusedThem: string;
  whatTheyWouldPayFor: string;
  missingFeature: string;
  riskOfChurn: "low" | "medium" | "high";
  nextAction: string;
  createdAt: string;
};
