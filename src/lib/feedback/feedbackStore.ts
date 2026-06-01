import { AppState } from "@/src/types";
import type { BetaFeedback, FeedbackType } from "@/src/types/feedback";

export function createFeedback(input: {
  state: AppState;
  type: FeedbackType;
  rating: number;
  whatHappened: string;
  expected: string;
  screenName: string;
}): BetaFeedback {
  return {
    id: `feedback-${Date.now()}`,
    userId: input.state.currentUser.id,
    businessId: input.state.businessId,
    type: input.type,
    rating: input.rating,
    whatHappened: input.whatHappened,
    expected: input.expected,
    screenName: input.screenName,
    appVersion: "beta-local",
    userPlan: input.state.currentPlan,
    businessType: input.state.profile.businessType,
    timestamp: new Date().toISOString()
  };
}
