export type SetupTaskId =
  | "business_details"
  | "business_logo"
  | "services"
  | "clients"
  | "current_jobs"
  | "calendar"
  | "connect_contacts"
  | "connect_calendar"
  | "contacts_import"
  | "jobs_calendar"
  | "invoice_setup"
  | "automations"
  | "ai_assistant"
  | "remember_book"
  | "import_data";

export type SetupStatus = "not_started" | "started" | "complete";

export type SetupTask = {
  id: SetupTaskId;
  status: SetupStatus;
  updatedAt?: string;
};
