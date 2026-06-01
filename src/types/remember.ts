export type RememberItemType =
  | "supplier"
  | "part"
  | "service"
  | "product"
  | "price"
  | "job_note"
  | "customer_note"
  | "warranty"
  | "general";

export type RememberItemSource = "manual" | "job" | "invoice" | "import" | "assistant";

export type RememberItem = {
  id: string;
  userId: string;
  businessId?: string;
  type: RememberItemType;
  title: string;
  description: string;
  supplierName?: string;
  customerId?: string;
  jobId?: string;
  documentId?: string;
  phone?: string;
  email?: string;
  website?: string;
  price?: number;
  costPrice?: number;
  sellPrice?: number;
  quantity?: number;
  unit?: string;
  partNumber?: string;
  serialNumber?: string;
  warrantyUntil?: string;
  tags: string[];
  photos?: string[];
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  source: RememberItemSource;
};

export type RememberDraft = Omit<RememberItem, "id" | "userId" | "businessId" | "createdAt" | "updatedAt">;
