export type FeedbackType =
  | "bug"
  | "confusing_screen"
  | "missing_feature"
  | "pricing_feedback"
  | "ai_response_issue"
  | "import_issue"
  | "other";

export type BetaFeedback = {
  id: string;
  userId: string;
  businessId?: string;
  type: FeedbackType;
  rating: number;
  whatHappened: string;
  expected: string;
  screenName: string;
  appVersion: string;
  userPlan: string;
  businessType?: string;
  timestamp: string;
};
