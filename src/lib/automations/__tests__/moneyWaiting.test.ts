import { defaultAutomationTemplates } from "@/src/data/automationTemplates";
import { initialState } from "@/src/data/mockData";
import { getSmartActionCards } from "@/src/lib/automations";
import type { AppState, Job, MoneyDocument } from "@/src/types";

function stateWith(patch: Partial<AppState>): AppState {
  return {
    ...JSON.parse(JSON.stringify(initialState)),
    ...patch
  };
}

describe("Money Waiting", () => {
  it("totals unpaid invoices, waiting quotes, and completed jobs not invoiced", () => {
    const completedJob: Job = {
      id: "job-1",
      customerId: "customer-1",
      customerName: "Ronald",
      title: "Geyser replacement",
      description: "Replace geyser",
      dueDate: new Date().toISOString(),
      price: 1000,
      amount: 1500,
      status: "Completed",
      notes: "",
      paymentStatus: "Not invoiced"
    };
    const unpaidInvoice: MoneyDocument = {
      id: "doc-1",
      type: "Invoice",
      number: "INV-1",
      issueDate: new Date().toISOString(),
      dueDate: new Date().toISOString(),
      businessName: "Demo",
      businessAddress: "",
      businessPhone: "",
      businessEmail: "",
      vatRegistered: false,
      pricingMode: "vatExclusive",
      customerName: "A Client",
      customerAddress: "",
      customerEmail: "",
      lineItems: [],
      subtotal: 2000,
      vatAmount: 0,
      total: 2000,
      paymentTerms: "",
      bankingDetails: "",
      notes: "",
      status: "overdue",
      pineXBranding: true
    };
    const sentQuote: MoneyDocument = {
      ...unpaidInvoice,
      id: "doc-2",
      type: "Quote",
      number: "Q-1",
      total: 750,
      status: "sent"
    };

    const result = getSmartActionCards(
      stateWith({ jobs: [completedJob], documents: [unpaidInvoice, sentQuote], invoices: [], quotes: [] }),
      defaultAutomationTemplates
    );

    expect(result.unpaidTotal).toBe(2000);
    expect(result.waitingQuoteTotal).toBe(750);
    expect(result.completedJobsNotInvoicedTotal).toBe(1500);
    expect(result.moneyWaiting).toBe(4250);
  });
});
