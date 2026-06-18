import { BusinessProfile, Customer, DocumentType, Job, LineItem, MoneyDocument, PricingMode } from "@/src/types";
import { formatMoney } from "@/src/utils/format";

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
  job?: Job;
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
  const number = `${input.type === "Quote" ? "Q" : "INV"}-${Date.now().toString().slice(-5)}`;
  const slug = (input.profile.businessName || "business").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const basePublicUrl = `https://pocket.pinexsystems.co.za`;

  return {
    type: input.vatRegistered && input.type === "Invoice" ? "Tax Invoice" : input.type,
    number,
    issueDate: now.toISOString(),
    dueDate: due.toISOString(),
    businessName: input.profile.businessName || "Your business",
    businessAddress: input.profile.businessAddress || input.profile.serviceArea || "Business address",
    businessPhone: input.profile.phone,
    businessEmail: input.profile.email,
    businessLogoUri: input.profile.businessLogo?.documentUri || input.profile.businessLogo?.headerUri || input.profile.logoUri,
    vatRegistered: input.vatRegistered,
    vatNumber: input.vatRegistered ? input.vatNumber : undefined,
    pricingMode: input.pricingMode,
    customerName: input.customer?.name ?? "Walk-in customer",
    customerAddress: input.customer?.address ?? "",
    customerEmail: input.customer?.email ?? "",
    customerId: input.customer?.id,
    jobId: input.job?.id,
    jobTitle: input.job?.title,
    paymentLink: input.profile.paymentLink,
    quoteApprovalLink: input.type === "Quote" ? `${basePublicUrl}/approve/${slug}/${number}` : undefined,
    publicDocumentLink: `${basePublicUrl}/d/${slug}/${number}`,
    lineItems: input.items,
    subtotal: totals.subtotal,
    vatAmount: totals.vatAmount,
    total: totals.total,
    paymentTerms: input.paymentTerms,
    bankingDetails: input.bankingDetails,
    notes: input.vatRegistered ? input.notes : `${input.notes ? `${input.notes} ` : ""}VAT not charged.`,
    status: "draft",
    pineXBranding: input.pineXBranding
  };
}

function escapeHtml(value: string | undefined) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function buildDocumentHtml(document: MoneyDocument) {
  const title = document.type === "Tax Invoice" ? "Tax Invoice" : document.type;
  const rows = document.lineItems.map((item) => {
    const lineTotal = Math.max(0, item.quantity * item.price - item.discount);
    return `
      <tr>
        <td>
          <strong>${escapeHtml(item.description)}</strong>
          <div class="muted">${item.quantity} x ${formatMoney(item.price)} less ${formatMoney(item.discount)}</div>
        </td>
        <td class="right">${formatMoney(lineTotal)}</td>
      </tr>
    `;
  }).join("");

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #111827; padding: 32px; }
          .shell { border: 1px solid #e5e7eb; border-radius: 24px; padding: 32px; }
          .top { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; }
          .logo { max-width: 220px; max-height: 80px; object-fit: contain; margin-bottom: 16px; }
          h1 { font-size: 34px; margin: 0 0 8px; letter-spacing: -0.04em; }
          h2 { font-size: 18px; margin: 28px 0 8px; }
          p { margin: 4px 0; line-height: 1.5; }
          .muted { color: #6b7280; font-size: 13px; }
          .badge { display: inline-block; padding: 8px 12px; border-radius: 999px; background: #eff6ff; color: #1e3a8a; font-weight: 700; text-transform: uppercase; font-size: 11px; }
          table { width: 100%; border-collapse: collapse; margin-top: 24px; }
          td { border-bottom: 1px solid #e5e7eb; padding: 14px 0; vertical-align: top; }
          .right { text-align: right; }
          .totals { margin-left: auto; margin-top: 22px; width: 280px; }
          .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
          .grand { font-size: 22px; font-weight: 800; border-top: 2px solid #111827; margin-top: 8px; padding-top: 12px; }
          .footer { margin-top: 32px; padding-top: 20px; border-top: 1px solid #e5e7eb; }
          .brand { margin-top: 28px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <main class="shell">
          <section class="top">
            <div>
              ${document.businessLogoUri ? `<img class="logo" src="${escapeHtml(document.businessLogoUri)}" alt="${escapeHtml(document.businessName)} logo" />` : ""}
              <div class="badge">${escapeHtml(document.status)}</div>
              <h1>${escapeHtml(title)} #${escapeHtml(document.number)}</h1>
              <p><strong>${escapeHtml(document.businessName)}</strong></p>
              <p class="muted">${escapeHtml(document.businessAddress)}</p>
              <p class="muted">${escapeHtml(document.businessPhone)} ${document.businessEmail ? `- ${escapeHtml(document.businessEmail)}` : ""}</p>
              ${document.vatRegistered ? `<p class="muted">VAT number: ${escapeHtml(document.vatNumber || "Not supplied")}</p>` : `<p class="muted">VAT not charged</p>`}
            </div>
            <div class="right">
              <p><strong>Issue date</strong></p>
              <p class="muted">${new Date(document.issueDate).toLocaleDateString("en-ZA")}</p>
              <p><strong>Due date</strong></p>
              <p class="muted">${new Date(document.dueDate).toLocaleDateString("en-ZA")}</p>
            </div>
          </section>

          <h2>Bill to</h2>
          <p><strong>${escapeHtml(document.customerName)}</strong></p>
          <p class="muted">${escapeHtml(document.customerAddress)}</p>
          <p class="muted">${escapeHtml(document.customerEmail)}</p>
          ${document.jobTitle ? `<h2>Work</h2><p>${escapeHtml(document.jobTitle)}</p>` : ""}

          <table>${rows}</table>

          <section class="totals">
            <div class="total-row"><span>Subtotal</span><strong>${formatMoney(document.subtotal)}</strong></div>
            <div class="total-row"><span>${document.vatRegistered ? "VAT 15%" : "VAT"}</span><strong>${document.vatRegistered ? formatMoney(document.vatAmount) : "Not charged"}</strong></div>
            <div class="total-row grand"><span>Total</span><span>${formatMoney(document.total)}</span></div>
          </section>

          <section class="footer">
            <h2>Payment</h2>
            <p>${escapeHtml(document.paymentTerms)}</p>
            <p class="muted">${escapeHtml(document.bankingDetails)}</p>
            ${document.paymentLink ? `<p><strong>Payment link:</strong> ${escapeHtml(document.paymentLink)}</p>` : ""}
            ${document.quoteApprovalLink ? `<p><strong>Approve quote:</strong> ${escapeHtml(document.quoteApprovalLink)}</p>` : ""}
            ${document.notes ? `<h2>Notes</h2><p>${escapeHtml(document.notes)}</p>` : ""}
            ${document.pineXBranding ? `<p class="brand">Created with Pine X Pocket OS</p>` : ""}
          </section>
        </main>
      </body>
    </html>
  `;
}
