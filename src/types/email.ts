export type MockEmailKind = "quote_request" | "proof_of_payment" | "booking_request" | "supplier_update" | "invoice_request";

export type EmailMessage = {
  id: string;
  fromName: string;
  fromEmail: string;
  subject: string;
  body: string;
  receivedAt: string;
  kind: MockEmailKind;
};

export type ExtractedEmailContact = {
  name: string;
  email: string;
  phone?: string;
};

export type ExtractedEmailJob = {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  title: string;
  notes: string;
  requestedDate?: string;
  estimatedPrice?: number;
};

export type EmailConnector = {
  listMessages: () => Promise<EmailMessage[]>;
  getMessage: (id: string) => Promise<EmailMessage | undefined>;
  extractContact: (message: EmailMessage) => ExtractedEmailContact;
  extractPossibleJob: (message: EmailMessage) => ExtractedEmailJob | undefined;
  createJobFromEmail: (message: EmailMessage) => ExtractedEmailJob | undefined;
};
