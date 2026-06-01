export type CalendarSyncStatus = "not_connected" | "synced" | "needs_review" | "failed";

export type PhoneCalendar = {
  id: string;
  title: string;
  allowsModifications?: boolean;
};

export type CalendarSyncSettings = {
  status: "not_connected" | "connected" | "permission_denied" | "needs_review" | "development_build_required";
  selectedCalendarId?: string;
  selectedCalendarTitle?: string;
  addNewScheduledJobs: boolean;
  updateWhenJobTimeChanges: boolean;
  askBeforeAdding: boolean;
  lastConnectedAt?: string;
};
