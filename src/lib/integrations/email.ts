import { EmailConnector, EmailMessage, ExtractedEmailContact, ExtractedEmailJob } from "@/src/types/email";

export const mockEmailMessages: EmailMessage[] = [
  {
    id: "email-quote-1",
    fromName: "Johan Venter",
    fromEmail: "johan@example.com",
    subject: "Quote for geyser check",
    body: "Hi, can you quote me to check a leaking geyser tomorrow morning? My number is 073 555 0199.",
    receivedAt: new Date().toISOString(),
    kind: "quote_request"
  },
  {
    id: "email-payment-1",
    fromName: "Naledi Mokoena",
    fromEmail: "naledi@example.com",
    subject: "Proof of payment",
    body: "Payment sent for invoice 104. Please confirm when received.",
    receivedAt: new Date(Date.now() - 3600000).toISOString(),
    kind: "proof_of_payment"
  },
  {
    id: "email-booking-1",
    fromName: "Aisha Khan",
    fromEmail: "aisha@example.com",
    subject: "Book service call",
    body: "Can you book a service call for Friday afternoon? The DB board keeps tripping.",
    receivedAt: new Date(Date.now() - 7200000).toISOString(),
    kind: "booking_request"
  },
  {
    id: "email-supplier-1",
    fromName: "Parts Desk",
    fromEmail: "parts@example.com",
    subject: "Parts update",
    body: "The replacement pump has arrived and is ready for collection.",
    receivedAt: new Date(Date.now() - 10800000).toISOString(),
    kind: "supplier_update"
  },
  {
    id: "email-invoice-1",
    fromName: "Thabo Dlamini",
    fromEmail: "thabo@example.com",
    subject: "Please send invoice",
    body: "Thanks for the repair. Please send me the invoice when you can.",
    receivedAt: new Date(Date.now() - 14400000).toISOString(),
    kind: "invoice_request"
  }
];

function titleFor(message: EmailMessage) {
  if (message.kind === "quote_request") return "Prepare quote";
  if (message.kind === "booking_request") return "Service booking";
  if (message.kind === "invoice_request") return "Send invoice";
  if (message.kind === "proof_of_payment") return "Confirm payment";
  return "Supplier follow-up";
}

function extractPhone(text: string) {
  return text.match(/(?:\+27|0)\d[\d\s-]{7,}/)?.[0].trim();
}

export const mockEmailConnector: EmailConnector = {
  async listMessages() {
    return mockEmailMessages;
  },
  async getMessage(id: string) {
    return mockEmailMessages.find((message) => message.id === id);
  },
  extractContact(message: EmailMessage): ExtractedEmailContact {
    return {
      name: message.fromName,
      email: message.fromEmail,
      phone: extractPhone(message.body)
    };
  },
  extractPossibleJob(message: EmailMessage): ExtractedEmailJob | undefined {
    if (message.kind === "supplier_update") return undefined;

    return {
      customerName: message.fromName,
      customerEmail: message.fromEmail,
      customerPhone: extractPhone(message.body),
      title: titleFor(message),
      notes: `${message.subject}\n\n${message.body}`,
      requestedDate: new Date(Date.now() + 86400000).toISOString(),
      estimatedPrice: message.kind === "quote_request" ? 1250 : 0
    };
  },
  createJobFromEmail(message: EmailMessage) {
    return this.extractPossibleJob(message);
  }
};

export function draftEmailReply(message: EmailMessage) {
  if (message.kind === "proof_of_payment") {
    return `Hi ${message.fromName}, thank you. I will check and confirm the payment shortly.`;
  }
  if (message.kind === "invoice_request") {
    return `Hi ${message.fromName}, thanks for the reminder. I will send the invoice through shortly.`;
  }
  if (message.kind === "supplier_update") {
    return "Thanks for the update. I will confirm collection shortly.";
  }
  return `Hi ${message.fromName}, thanks for the message. I can help with this and will confirm the next step shortly.`;
}
