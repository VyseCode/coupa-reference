import { z } from "zod";
const money = z.number().finite().nonnegative();
const requiredText = (max = 160) => z.string().trim().min(1).max(max);
export const supplierInput = z.object({
  supplierNumber: requiredText(40),
  name: requiredText(),
  category: requiredText(80),
  status: z.enum(["Active", "Pending review", "Inactive"]).default("Active"),
  email: z.email(),
  location: requiredText(100),
  contactName: requiredText(120),
  paymentTerms: requiredText(40).default("Net 30"),
  risk: z.enum(["Low", "Medium", "High"]).default("Low"),
  rating: z.number().min(0).max(5).default(4),
  spendYtd: money.default(0),
  notes: z.string().max(800).optional(),
});
export const catalogInput = z.object({
  sku: requiredText(40),
  name: requiredText(),
  category: requiredText(80),
  supplierId: requiredText(100),
  supplierName: requiredText(),
  unitPrice: money,
  unit: requiredText(30).default("each"),
  status: z
    .enum(["Available", "Out of stock", "Archived"])
    .default("Available"),
  description: z.string().max(800).default(""),
});
export const lineInput = z.object({
  catalogItemId: requiredText(100),
  itemName: requiredText(),
  quantity: z.number().int().min(1).max(10000),
  unitPrice: money,
});
export const requisitionInput = z.object({
  title: requiredText(),
  description: z.string().max(1000).default(""),
  requester: requiredText(120),
  department: requiredText(80),
  costCenter: requiredText(40),
  supplierId: requiredText(100),
  supplierName: requiredText(),
  items: z.array(lineInput).min(1).max(30),
  budgetId: requiredText(100),
});
export const invoiceInput = z.object({
  invoiceNumber: requiredText(60),
  supplierId: requiredText(100),
  supplierName: requiredText(),
  poNumber: z.string().max(60).default("—"),
  amount: money,
  invoiceDate: z.iso.date(),
  dueDate: z.iso.date(),
  matchStatus: z
    .enum(["Matched", "Variance", "Unmatched"])
    .default("Unmatched"),
  status: z
    .enum(["New", "In review", "Approved", "On hold", "Paid (simulated)"])
    .default("New"),
  description: z.string().max(500).default(""),
  assignedTo: requiredText(120).default("Unassigned"),
});
export const budgetInput = z.object({
  budgetName: requiredText(120),
  department: requiredText(80),
  owner: requiredText(120),
  period: requiredText(30),
  allocated: money,
  committed: money.default(0),
  status: z.enum(["On track", "Watch", "Over budget"]).default("On track"),
});
export const actionInput = z.object({
  action: z.enum([
    "submit",
    "approve",
    "reject",
    "cancel",
    "create-po",
    "assign",
    "review",
    "hold",
    "match",
    "update-status",
    "receive-po",
    "close-po",
  ]),
  actor: requiredText(120).default("Jordan Davis"),
  comment: z.string().max(1000).optional(),
  owner: z.string().trim().min(1).max(120).optional(),
  status: z.string().optional(),
});
export const resourceCreateSchemas = {
  suppliers: supplierInput,
  catalog: catalogInput,
  requisitions: requisitionInput,
  invoices: invoiceInput,
  budgets: budgetInput,
} as const;
export type ResourceName =
  | keyof typeof resourceCreateSchemas
  | "purchase-orders"
  | "approvals"
  | "audit";
