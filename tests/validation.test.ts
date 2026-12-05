import { describe, expect, it } from "vitest";
import {
  actionInput,
  budgetInput,
  invoiceInput,
  requisitionInput,
  supplierInput,
} from "@/lib/validation";
import { budgetHealth, invoiceMatchStatus } from "@/lib/policies";

describe("procurement input validation", () => {
  it("applies safe supplier defaults while requiring valid contact metadata", () => {
    const parsed = supplierInput.parse({
      supplierNumber: "SUP-2001",
      name: "Fictional Vendor",
      category: "Software",
      email: "vendor@example.test",
      location: "Portland, OR",
      contactName: "Taylor Demo",
    });

    expect(parsed.status).toBe("Active");
    expect(parsed.paymentTerms).toBe("Net 30");
    expect(parsed.spendYtd).toBe(0);
  });

  it("rejects malformed supplier email and invalid risk scores", () => {
    expect(() =>
      supplierInput.parse({
        supplierNumber: "SUP-2001",
        name: "Fictional Vendor",
        category: "Software",
        email: "not-an-email",
        location: "Portland",
        contactName: "Taylor",
        risk: "Critical",
      }),
    ).toThrow();
  });

  it("requires a positive whole-number quantity and at least one request line", () => {
    const base = {
      title: "Demo request",
      requester: "Jordan Davis",
      department: "Engineering",
      costCenter: "ENG-120",
      supplierId: "sup-demo",
      supplierName: "Demo Supplier",
      budgetId: "bud-demo",
    };

    expect(() => requisitionInput.parse({ ...base, items: [] })).toThrow();
    expect(() =>
      requisitionInput.parse({
        ...base,
        items: [
          {
            catalogItemId: "cat-demo",
            itemName: "Demo item",
            quantity: 0.5,
            unitPrice: 10,
          },
        ],
      }),
    ).toThrow();
  });

  it("rejects negative budget values", () => {
    expect(() =>
      budgetInput.parse({
        budgetName: "Demo budget",
        department: "Engineering",
        owner: "Jordan Davis",
        period: "FY 2026",
        allocated: -1,
      }),
    ).toThrow();
  });

  it("requires ISO calendar dates and non-negative invoice amounts", () => {
    const base = {
      invoiceNumber: "INV-DEMO",
      supplierId: "sup-demo",
      supplierName: "Demo Supplier",
      poNumber: "PO-DEMO",
      amount: 25,
      invoiceDate: "2026-12-01",
      dueDate: "2026-12-31",
    };

    expect(invoiceInput.parse(base).status).toBe("New");
    expect(() =>
      invoiceInput.parse({ ...base, invoiceDate: "2026-02-30" }),
    ).toThrow();
    expect(() => invoiceInput.parse({ ...base, amount: -10 })).toThrow();
  });

  it("accepts only explicit procurement workflow actions", () => {
    expect(actionInput.parse({ action: "approve" }).actor).toBe("Jordan Davis");
    expect(() => actionInput.parse({ action: "transfer-funds" })).toThrow();
  });
});

describe("spend controls", () => {
  it("classifies budget health at utilization boundaries", () => {
    expect(budgetHealth(100, 79.99)).toBe("On track");
    expect(budgetHealth(100, 80)).toBe("Watch");
    expect(budgetHealth(100, 100)).toBe("Watch");
    expect(budgetHealth(100, 100.01)).toBe("Over budget");
    expect(budgetHealth(0, 0)).toBe("On track");
    expect(budgetHealth(0, 1)).toBe("Over budget");
  });

  it("matches invoice totals to purchase orders without implying payment", () => {
    expect(invoiceMatchStatus(1200, 1200)).toBe("Matched");
    expect(invoiceMatchStatus(1200, 1199)).toBe("Variance");
    expect(invoiceMatchStatus(1200)).toBe("Unmatched");
  });
});
