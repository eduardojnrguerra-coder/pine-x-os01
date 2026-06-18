import { calculateDocumentTotals } from "@/src/services/documents";

describe("document totals", () => {
  it("does not allow discounts to make invoice totals negative", () => {
    const totals = calculateDocumentTotals(
      [{ description: "Repair", quantity: 1, price: 100, discount: 250 }],
      false,
      "vatExclusive"
    );

    expect(totals.subtotal).toBe(0);
    expect(totals.vatAmount).toBe(0);
    expect(totals.total).toBe(0);
  });
});
