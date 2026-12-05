import type { BudgetRecord } from "@/models/budget";
import type { InvoiceRecord } from "@/models/invoice";

export type InvoiceMatch = InvoiceRecord["matchStatus"];
export type BudgetHealth = BudgetRecord["status"];

export function invoiceMatchStatus(
  invoiceAmount: number,
  orderAmount?: number,
): InvoiceMatch {
  if (orderAmount === undefined) return "Unmatched";
  return Math.abs(invoiceAmount - orderAmount) < 0.01 ? "Matched" : "Variance";
}

export function budgetHealth(
  allocated: number,
  committed: number,
): BudgetHealth {
  if (allocated <= 0) return committed > 0 ? "Over budget" : "On track";
  const utilization = committed / allocated;
  if (utilization > 1) return "Over budget";
  return utilization >= 0.8 ? "Watch" : "On track";
}
