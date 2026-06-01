import { Customer, JobStatus } from "@/src/types";

export type ImportKind = "clients" | "jobs" | "invoices" | "remember" | "mixed";
export type ImportSourceType = "paste" | "csv" | "excel_placeholder" | "pdf_placeholder" | "image_placeholder" | "unknown";
export type UploadFileType = "image" | "pdf" | "csv" | "excel" | "text" | "unknown";
export type ImportContentType =
  | "client_list"
  | "job_list"
  | "invoice_list"
  | "quote_list"
  | "id_licence_passport"
  | "bank_statement"
  | "payslip"
  | "medical_document"
  | "tax_document"
  | "legal_document"
  | "unknown_sensitive_document"
  | "unknown";
export type SafeExtractionChoice =
  | "create_customer"
  | "create_job"
  | "save_private_note"
  | "extract_contact_details_only"
  | "do_not_import";

export type SensitiveDetectionResult = {
  fileType: UploadFileType;
  contentType: ImportContentType;
  mayBeSensitive: boolean;
  reasons: string[];
  maskedPreview: string;
  safeText: string;
  riskLevel: "low" | "medium" | "high";
};

export type ImportColumnMap = Record<string, string>;

export type ImportClientRow = {
  customerName: string;
  phone: string;
  email?: string;
  address?: string;
  companyName?: string;
  notes?: string;
  tags?: string[];
  lastJobDate?: string;
  outstandingBalance?: number;
  duplicate?: boolean;
  needsReview?: boolean;
  skipped?: boolean;
};

export type ImportJobRow = {
  jobTitle: string;
  customerName: string;
  customerPhone?: string;
  description?: string;
  status?: JobStatus;
  scheduledAt?: string;
  dueAt?: string;
  dropOffTime?: string;
  collectionTime?: string;
  address?: string;
  amount?: number;
  notes?: string;
  latestUpdate?: string;
  duplicate?: boolean;
  needsReview?: boolean;
  skipped?: boolean;
};

export type ImportAnalysis = {
  sourceType: ImportSourceType;
  kind: ImportKind;
  columns: string[];
  columnMap: ImportColumnMap;
  clientRows: ImportClientRow[];
  jobRows: ImportJobRow[];
  issues: string[];
};

export type ImportSummary = {
  clientsImported: number;
  jobsImported: number;
  skipped: number;
  needsReview: number;
  duplicates: number;
};

export type ImportedCustomer = Omit<Customer, "id">;
