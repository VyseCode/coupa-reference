import { randomUUID } from "node:crypto";
import type { Model } from "mongoose";
import { Supplier } from "@/models/supplier";
import { CatalogItem } from "@/models/catalog-item";
import { Requisition } from "@/models/requisition";
import { PurchaseOrder } from "@/models/purchase-order";
import { Invoice } from "@/models/invoice";
import { Budget } from "@/models/budget";
import { Approval } from "@/models/approval";
import { AuditEvent } from "@/models/audit-event";
import type { ResourceName } from "@/lib/validation";
type AnyRecord = Record<string, unknown>;
type AnyModel = Model<AnyRecord>;
const modelFor: Record<ResourceName, AnyModel> = {
  suppliers: Supplier as unknown as AnyModel,
  catalog: CatalogItem as unknown as AnyModel,
  requisitions: Requisition as unknown as AnyModel,
  "purchase-orders": PurchaseOrder as unknown as AnyModel,
  invoices: Invoice as unknown as AnyModel,
  budgets: Budget as unknown as AnyModel,
  approvals: Approval as unknown as AnyModel,
  audit: AuditEvent as unknown as AnyModel,
};
const searchable: Record<ResourceName, string[]> = {
  suppliers: ["name", "supplierNumber", "category", "location", "contactName"],
  catalog: ["name", "sku", "category", "supplierName"],
  requisitions: [
    "title",
    "requestNumber",
    "requester",
    "department",
    "supplierName",
  ],
  "purchase-orders": [
    "poNumber",
    "requestNumber",
    "supplierName",
    "department",
  ],
  invoices: ["invoiceNumber", "supplierName", "poNumber", "description"],
  budgets: ["budgetName", "department", "owner", "period"],
  approvals: ["requestNumber", "approver", "state"],
  audit: ["entityType", "entityId", "action", "actor", "details"],
};
export function isResourceName(value: string): value is ResourceName {
  return Object.hasOwn(modelFor, value);
}
function escapedRegex(value: string) {
  const special = ".*+?^" + "$" + "{}()|[]\\";
  return Array.from(value)
    .map((char) => (special.includes(char) ? "\\" + char : char))
    .join("");
}
export async function listResource(
  resource: ResourceName,
  params: URLSearchParams,
) {
  const query: Record<string, unknown> = {};
  const status = params.get("status");
  const department = params.get("department");
  const category = params.get("category");
  if (resource === "approvals") query.state = status ?? "Pending";
  else if (status && resource !== "audit") query.status = status;
  if (
    department &&
    ["requisitions", "budgets", "purchase-orders"].includes(resource)
  )
    query.department = department;
  if (category && ["suppliers", "catalog"].includes(resource))
    query.category = category;
  const text = params.get("q")?.trim();
  if (text) {
    const term = new RegExp(escapedRegex(text.slice(0, 100)), "i");
    query.$or = searchable[resource].map((field) => ({ [field]: term }));
  }
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.max(1, Math.min(200, Number(params.get("limit")) || 100));
  const model = modelFor[resource];
  const filter = query as never;
  const [items, total] = await Promise.all([
    model
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    model.countDocuments(filter),
  ]);
  if (resource !== "approvals") return { items, total, page, limit };
  const requisitionIds = items.map((item) => String(item.requisitionId ?? ""));
  const related = await Requisition.find({
    _id: { $in: requisitionIds },
  }).lean();
  const byId = new Map(related.map((item) => [String(item._id), item]));
  return {
    items: items.map((item) => ({
      ...item,
      requisition: byId.get(String(item.requisitionId)) ?? null,
    })),
    total,
    page,
    limit,
  };
}
export async function getDashboardData() {
  const params = new URLSearchParams("limit=200");
  const [
    supplierData,
    catalogData,
    requisitionData,
    poData,
    invoiceData,
    budgetData,
    approvalData,
    auditData,
  ] = await Promise.all([
    listResource("suppliers", params),
    listResource("catalog", params),
    listResource("requisitions", params),
    listResource("purchase-orders", params),
    listResource("invoices", params),
    listResource("budgets", params),
    listResource("approvals", params),
    listResource("audit", params),
  ]);
  const budgetItems = budgetData.items as unknown as Array<{
    allocated: number;
    committed: number;
  }>;
  const reqItems = requisitionData.items as unknown as Array<{
    amount: number;
    status: string;
  }>;
  const invoiceItems = invoiceData.items as unknown as Array<{
    amount: number;
    status: string;
    matchStatus: string;
  }>;
  const poItems = poData.items as unknown as Array<{ amount: number }>;
  return {
    suppliers: supplierData.items,
    catalog: catalogData.items,
    requisitions: requisitionData.items,
    purchaseOrders: poData.items,
    invoices: invoiceData.items,
    budgets: budgetData.items,
    approvals: approvalData.items,
    audit: auditData.items,
    summary: {
      committedSpend: budgetItems.reduce(
        (sum, item) => sum + item.committed,
        0,
      ),
      budgetAvailable: budgetItems.reduce(
        (sum, item) => sum + Math.max(0, item.allocated - item.committed),
        0,
      ),
      pendingRequisitions: reqItems.filter(
        (item) => item.status === "Pending approval",
      ).length,
      pendingApprovals: approvalData.total,
      openInvoices: invoiceItems.filter((item) =>
        ["New", "In review", "On hold"].includes(item.status),
      ).length,
      poCount: poItems.length,
    },
  };
}
export async function getResourceById(resource: ResourceName, id: string) {
  const item = await modelFor[resource].findById(id).lean();
  if (!item) return null;
  if (resource !== "requisitions") return item;
  const audit = await AuditEvent.find({
    entityType: "requisition",
    entityId: id,
  })
    .sort({ occurredAt: -1 })
    .limit(50)
    .lean();
  return { ...item, audit };
}
export async function createAudit(
  entityType: string,
  entityId: string,
  action: string,
  actor: string,
  details = "",
) {
  const record = await AuditEvent.create({
    _id: "audit-" + randomUUID(),
    entityType,
    entityId,
    action,
    actor,
    details,
    occurredAt: new Date().toISOString(),
  });
  return record.toObject();
}
export { modelFor, randomUUID };
