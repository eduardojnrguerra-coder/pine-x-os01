import { BusinessProfile, Customer, DocumentType, LineItem, MoneyDocument, PricingMode } from "@/src/types";

export function calculateDocumentTotals(
  items: Array<LineItem & { discount: number }>,
  vatRegistered: boolean,
  pricingMode: PricingMode
) {
  const gross = items.reduce((sum, item) => {
    const lineTotal = Math.max(0, item.quantity * item.price - item.discount);
    return sum + lineTotal;
  }, 0);
  if (!vatRegistered) {
    return { subtotal: gross, vatAmount: 0, total: gross };
  }

  if (pricingMode === "vatInclusive") {
    const subtotal = gross / 1.15;
    const vatAmount = gross - subtotal;
    return { subtotal, vatAmount, total: gross };
  }

  const vatAmount = gross * 0.15;
  return { subtotal: gross, vatAmount, total: gross + vatAmount };
}

export function createMoneyDocument(input: {
  type: DocumentType;
  profile: BusinessProfile;
  customer?: Customer;
  vatRegistered: boolean;
  vatNumber?: string;
  pricingMode: PricingMode;
  items: Array<LineItem & { discount: number }>;
  paymentTerms: string;
  bankingDetails: string;
  notes: string;
  pineXBranding: boolean;
}): Omit<MoneyDocument, "id"> {
  const totals = calculateDocumentTotals(input.items, input.vatRegistered, input.pricingMode);
  const now = new Date();
  const due = new Date(Date.now() + 7 * 86400000);

  return {
    type: input.vatRegistered && input.type === "Invoice" ? "Tax Invoice" : input.type,
    number: `${input.type === "Quote" ? "Q" : "INV"}-${Date.now().toString().slice(-5)}`,
    issueDate: now.toISOString(),
    dueDate: due.toISOString(),
    businessName: input.profile.businessName || "Your business",
    businessAddress: input.profile.businessAddress || input.profile.serviceArea || "Business address",
    businessPhone: input.profile.phone,
    businessEmail: input.profile.email,
    vatRegistered: input.vatRegistered,
    vatNumber: input.vatRegistered ? input.vatNumber : undefined,
    pricingMode: input.pricingMode,
    customerName: input.customer?.name ?? "Walk-in customer",
    customerAddress: input.customer?.address ?? "",
    customerEmail: input.customer?.email ?? "",
    lineItems: input.items,
    subtotal: totals.subtotal,
    vatAmount: totals.vatAmount,
    total: totals.total,
    paymentTerms: input.paymentTerms,
    bankingDetails: input.bankingDetails,
    notes: input.vatRegistered ? input.notes : `${input.notes ? `${input.notes} ` : ""}VAT not charged.`,
    status: input.type === "Invoice" ? "sent" : "draft",
    pineXBranding: input.pineXBranding
  };
}
