import { randomUUID } from "node:crypto";
import { Supplier } from "@/models/supplier";
import { CatalogItem } from "@/models/catalog-item";
import { Requisition } from "@/models/requisition";
import { PurchaseOrder } from "@/models/purchase-order";
import { Invoice } from "@/models/invoice";
import { Budget } from "@/models/budget";
import { Approval } from "@/models/approval";
import {
  resourceCreateSchemas,
  actionInput,
  supplierInput,
  catalogInput,
  invoiceInput,
  budgetInput,
  type ResourceName,
} from "@/lib/validation";
import { budgetHealth, invoiceMatchStatus } from "@/lib/policies";
import { createAudit } from "./records";
export class DomainError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
const now = () => new Date().toISOString();
const id = (prefix: string) => prefix + "-" + randomUUID();
const year = () => new Date().getFullYear();
const requestNumber = () =>
  "REQ-" + year() + "-" + randomUUID().slice(0, 6).toUpperCase();
const purchaseOrderNumber = () =>
  "PO-" + year() + "-" + randomUUID().slice(0, 6).toUpperCase();
export async function createResource(resource: ResourceName, body: unknown) {
  if (!(resource in resourceCreateSchemas))
    throw new DomainError(
      "Creating this record directly is not supported.",
      405,
    );
  const schema =
    resourceCreateSchemas[resource as keyof typeof resourceCreateSchemas];
  const data = schema.parse(body);
  if (resource === "requisitions") {
    const payload = data as ReturnType<
      typeof resourceCreateSchemas.requisitions.parse
    >;
    const supplier = await Supplier.findById(payload.supplierId);
    if (!supplier || supplier.status !== "Active")
      throw new DomainError(
        "Choose an active supplier before creating a request.",
      );
    const ids = [...new Set(payload.items.map((line) => line.catalogItemId))];
    const products = await CatalogItem.find({
      _id: { $in: ids },
      status: "Available",
    });
    if (products.length !== ids.length)
      throw new DomainError(
        "One or more catalog items are unavailable. Refresh the catalog and try again.",
      );
    const productMap = new Map(
      products.map((product) => [String(product._id), product]),
    );
    const lines = payload.items.map((line) => {
      const product = productMap.get(line.catalogItemId);
      if (!product || product.supplierId !== payload.supplierId)
        throw new DomainError(
          "All line items must be available from the selected supplier.",
        );
      return {
        catalogItemId: line.catalogItemId,
        itemName: product.name,
        quantity: line.quantity,
        unitPrice: product.unitPrice,
      };
    });
    const budget = await Budget.findById(payload.budgetId);
    if (!budget) throw new DomainError("Select an existing budget.");
    const amount =
      Math.round(
        lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0) *
          100,
      ) / 100;
    const record = await Requisition.create({
      _id: id("req"),
      requestNumber: requestNumber(),
      ...payload,
      items: lines,
      amount,
      status: "Draft",
    });
    await createAudit(
      "requisition",
      String(record._id),
      "Draft created",
      payload.requester,
      "Created " + record.requestNumber + " for " + amount.toFixed(2) + ".",
    );
    return record.toObject();
  }
  if (resource === "suppliers") {
    const record = await Supplier.create({ _id: id("sup"), ...data });
    await createAudit(
      "supplier",
      String(record._id),
      "Supplier created",
      "Jordan Davis",
      record.name,
    );
    return record.toObject();
  }
  if (resource === "catalog") {
    const payload = data as ReturnType<typeof catalogInput.parse>;
    const supplier = await Supplier.findById(payload.supplierId);
    if (!supplier) throw new DomainError("Choose an existing supplier.");
    const record = await CatalogItem.create({
      _id: id("cat"),
      ...payload,
      supplierName: supplier.name,
    });
    await createAudit(
      "catalog",
      String(record._id),
      "Catalog item created",
      "Jordan Davis",
      record.name,
    );
    return record.toObject();
  }
  if (resource === "invoices") {
    const payload = data as ReturnType<typeof invoiceInput.parse>;
    const supplier = await Supplier.findById(payload.supplierId);
    if (!supplier) throw new DomainError("Choose an existing supplier.");
    const purchaseOrder =
      payload.poNumber === "—"
        ? null
        : await PurchaseOrder.findOne({ poNumber: payload.poNumber });
    const record = await Invoice.create({
      _id: id("inv"),
      ...payload,
      supplierName: supplier.name,
      matchStatus: invoiceMatchStatus(payload.amount, purchaseOrder?.amount),
    });
    await createAudit(
      "invoice",
      String(record._id),
      "Invoice received",
      "Jordan Davis",
      record.invoiceNumber,
    );
    return record.toObject();
  }
  if (resource === "budgets") {
    const payload = data as ReturnType<typeof budgetInput.parse>;
    payload.status = budgetHealth(payload.allocated, payload.committed);
    const record = await Budget.create({ _id: id("bud"), ...payload });
    await createAudit(
      "budget",
      String(record._id),
      "Budget created",
      "Jordan Davis",
      record.budgetName,
    );
    return record.toObject();
  }
  throw new DomainError("Creating this record is not supported.", 405);
}
async function recordRequisitionAction(
  recordId: string,
  action: ReturnType<typeof actionInput.parse>,
) {
  const current = await Requisition.findById(recordId);
  if (!current) throw new DomainError("Requisition not found.", 404);
  const actor = action.actor;
  const reqId = String(current._id);
  if (action.action === "submit") {
    if (!["Draft", "Rejected"].includes(current.status))
      throw new DomainError(
        "Only draft or returned requests can be submitted.",
        409,
      );
    const submittedAt = now();
    const submitted = await Requisition.findOneAndUpdate(
      { _id: reqId, status: current.status },
      {
        $set: { status: "Pending approval", submittedAt },
        $unset: { rejectionReason: 1 },
      },
      { new: true },
    );
    if (!submitted)
      throw new DomainError(
        "This request was already actioned. Refresh and try again.",
        409,
      );
    await Approval.findOneAndUpdate(
      { requisitionId: reqId },
      {
        $set: {
          requestNumber: submitted.requestNumber,
          approver: actor,
          state: "Pending",
          comment: "",
        },
        $setOnInsert: { _id: id("approval"), requisitionId: reqId },
      },
      { upsert: true, new: true },
    );
    await createAudit(
      "requisition",
      reqId,
      "Submitted",
      actor,
      "Submitted " + submitted.requestNumber + " for approval.",
    );
    return submitted.toObject();
  }
  if (action.action === "approve") {
    if (current.status !== "Pending approval")
      throw new DomainError(
        "Only requests awaiting approval can be approved.",
        409,
      );
    const budget = await Budget.findById(current.budgetId);
    if (!budget)
      throw new DomainError("The linked budget no longer exists.", 409);
    const reservedBudget = await Budget.findOneAndUpdate(
      {
        _id: budget._id,
        committed: { $lte: budget.allocated - current.amount },
      },
      { $inc: { committed: current.amount } },
      { new: true },
    );
    if (!reservedBudget)
      throw new DomainError(
        "Approval would exceed the " +
          budget.budgetName +
          " allocation. Adjust the budget before approving.",
        409,
      );
    const updated = await Requisition.findOneAndUpdate(
      { _id: reqId, status: "Pending approval" },
      { $set: { status: "Approved", approvedAt: now() } },
      { new: true },
    );
    if (!updated) {
      await Budget.updateOne(
        { _id: budget._id },
        { $inc: { committed: -current.amount } },
      );
      throw new DomainError(
        "This request was already actioned. Refresh and try again.",
        409,
      );
    }
    await Budget.updateOne(
      { _id: budget._id },
      {
        $set: {
          status: budgetHealth(
            reservedBudget.allocated,
            reservedBudget.committed,
          ),
        },
      },
    );
    await Approval.findOneAndUpdate(
      { requisitionId: reqId },
      {
        $set: {
          state: "Approved",
          approver: actor,
          comment: action.comment ?? "",
          actedAt: now(),
        },
      },
      { upsert: true, setDefaultsOnInsert: true },
    );
    await createAudit(
      "requisition",
      reqId,
      "Approved",
      actor,
      action.comment || "Approved for " + updated.amount.toFixed(2) + ".",
    );
    return updated.toObject();
  }
  if (action.action === "reject") {
    if (current.status !== "Pending approval")
      throw new DomainError(
        "Only requests awaiting approval can be rejected.",
        409,
      );
    if (!action.comment?.trim())
      throw new DomainError(
        "Add a short reason before returning this request.",
      );
    const updated = await Requisition.findOneAndUpdate(
      { _id: reqId, status: "Pending approval" },
      { $set: { status: "Rejected", rejectionReason: action.comment } },
      { new: true },
    );
    if (!updated)
      throw new DomainError(
        "This request was already actioned. Refresh and try again.",
        409,
      );
    await Approval.findOneAndUpdate(
      { requisitionId: reqId },
      {
        $set: {
          state: "Rejected",
          approver: actor,
          comment: action.comment,
          actedAt: now(),
        },
      },
      { upsert: true, setDefaultsOnInsert: true },
    );
    await createAudit(
      "requisition",
      reqId,
      "Returned for changes",
      actor,
      action.comment,
    );
    return updated.toObject();
  }
  if (action.action === "cancel") {
    if (!["Draft", "Pending approval", "Rejected"].includes(current.status))
      throw new DomainError(
        "Only draft, pending, or returned requests can be cancelled.",
        409,
      );
    current.status = "Cancelled";
    await current.save();
    await Approval.updateOne(
      { requisitionId: reqId, state: "Pending" },
      {
        $set: {
          state: "Rejected",
          comment: "Request cancelled",
          approver: actor,
          actedAt: now(),
        },
      },
    );
    await createAudit(
      "requisition",
      reqId,
      "Cancelled",
      actor,
      action.comment ?? "Request cancelled by requester.",
    );
    return current.toObject();
  }
  if (action.action === "create-po") {
    if (current.status !== "Approved" && current.status !== "PO created")
      throw new DomainError(
        "A purchase order can only be created from an approved request.",
        409,
      );
    const existing = await PurchaseOrder.findOne({ requisitionId: reqId });
    if (existing) return existing.toObject();
    const po = await PurchaseOrder.create({
      _id: id("po"),
      poNumber: purchaseOrderNumber(),
      requisitionId: reqId,
      requestNumber: current.requestNumber,
      supplierId: current.supplierId,
      supplierName: current.supplierName,
      amount: current.amount,
      department: current.department,
      status: "Issued",
      items: current.items,
      issuedAt: now(),
    });
    current.status = "PO created";
    current.poId = String(po._id);
    await current.save();
    await createAudit(
      "purchase-order",
      String(po._id),
      "Purchase order issued",
      actor,
      po.poNumber + " created from " + current.requestNumber + ".",
    );
    await createAudit(
      "requisition",
      reqId,
      "Purchase order created",
      actor,
      po.poNumber,
    );
    return po.toObject();
  }
  throw new DomainError("That action is not valid for requisitions.", 400);
}
async function patchInvoice(
  recordId: string,
  action: ReturnType<typeof actionInput.parse>,
) {
  const invoice = await Invoice.findById(recordId);
  if (!invoice) throw new DomainError("Invoice not found.", 404);
  if (action.action === "assign") {
    if (!action.owner?.trim())
      throw new DomainError("Choose an owner before assigning.");
    invoice.assignedTo = action.owner;
  } else if (action.action === "review") invoice.status = "In review";
  else if (action.action === "hold") invoice.status = "On hold";
  else if (action.action === "match") {
    const po = await PurchaseOrder.findOne({ poNumber: invoice.poNumber });
    invoice.matchStatus = invoiceMatchStatus(invoice.amount, po?.amount);
  } else if (action.action === "update-status") {
    const next = action.status;
    if (
      !["New", "In review", "Approved", "On hold", "Paid (simulated)"].includes(
        next ?? "",
      )
    )
      throw new DomainError("Choose a valid invoice status.");
    invoice.status = next as typeof invoice.status;
  } else throw new DomainError("That action is not valid for invoices.");
  await invoice.save();
  await createAudit(
    "invoice",
    recordId,
    action.action,
    action.actor,
    action.comment ?? "Updated invoice " + invoice.invoiceNumber + ".",
  );
  return invoice.toObject();
}
export async function applyAction(
  resource: ResourceName,
  recordId: string,
  body: unknown,
) {
  const action = actionInput.parse(body);
  if (resource === "requisitions")
    return recordRequisitionAction(recordId, action);
  if (resource === "invoices") return patchInvoice(recordId, action);
  if (resource === "budgets" && action.action === "assign") {
    const budget = await Budget.findById(recordId);
    if (!budget) throw new DomainError("Budget not found.", 404);
    if (!action.owner?.trim()) throw new DomainError("Choose a budget owner.");
    budget.owner = action.owner;
    await budget.save();
    await createAudit(
      "budget",
      recordId,
      "Owner assigned",
      action.actor,
      "Owner set to " + action.owner + ".",
    );
    return budget.toObject();
  }
  if (
    resource === "purchase-orders" &&
    ["receive-po", "close-po", "cancel"].includes(action.action)
  ) {
    const po = await PurchaseOrder.findById(recordId);
    if (!po) throw new DomainError("Purchase order not found.", 404);
    if (action.action === "receive-po" && po.status !== "Issued")
      throw new DomainError(
        "Only issued purchase orders can be marked received.",
        409,
      );
    if (action.action === "close-po" && po.status !== "Received")
      throw new DomainError("Receive the order before closing it.", 409);
    if (action.action === "cancel" && po.status !== "Issued")
      throw new DomainError(
        "Only an issued purchase order can be cancelled.",
        409,
      );
    po.status =
      action.action === "receive-po"
        ? "Received"
        : action.action === "close-po"
          ? "Closed"
          : "Cancelled";
    await po.save();
    await createAudit(
      "purchase-order",
      recordId,
      po.status,
      action.actor,
      action.comment ?? po.poNumber + " status updated.",
    );
    return po.toObject();
  }
  throw new DomainError("That action is not supported for this resource.", 400);
}
export async function patchResource(
  resource: ResourceName,
  recordId: string,
  body: unknown,
) {
  if (resource === "suppliers") {
    const data = supplierInput.partial().parse(body);
    const updated = await Supplier.findByIdAndUpdate(
      recordId,
      { $set: data },
      { new: true, runValidators: true },
    );
    if (!updated) throw new DomainError("Supplier not found.", 404);
    await createAudit(
      "supplier",
      recordId,
      "Supplier updated",
      "Jordan Davis",
      updated.name,
    );
    return updated.toObject();
  }
  if (resource === "catalog") {
    const data = catalogInput.partial().parse(body);
    if (data.supplierId) {
      const supplier = await Supplier.findById(data.supplierId);
      if (!supplier) throw new DomainError("Choose an existing supplier.");
      data.supplierName = supplier.name;
    }
    const updated = await CatalogItem.findByIdAndUpdate(
      recordId,
      { $set: data },
      { new: true, runValidators: true },
    );
    if (!updated) throw new DomainError("Catalog item not found.", 404);
    await createAudit(
      "catalog",
      recordId,
      "Catalog item updated",
      "Jordan Davis",
      updated.name,
    );
    return updated.toObject();
  }
  if (resource === "budgets") {
    const data = budgetInput.partial().parse(body);
    const current = await Budget.findById(recordId);
    if (!current) throw new DomainError("Budget not found.", 404);
    data.status = budgetHealth(
      data.allocated ?? current.allocated,
      data.committed ?? current.committed,
    );
    const updated = await Budget.findByIdAndUpdate(
      recordId,
      { $set: data },
      { new: true, runValidators: true },
    );
    if (!updated) throw new DomainError("Budget not found.", 404);
    await createAudit(
      "budget",
      recordId,
      "Budget updated",
      "Jordan Davis",
      updated.budgetName,
    );
    return updated.toObject();
  }
  throw new DomainError(
    "Direct updates are not supported for this resource.",
    405,
  );
}
export async function removeResource(resource: ResourceName, recordId: string) {
  if (resource === "suppliers") {
    const supplier = await Supplier.findById(recordId);
    if (!supplier) throw new DomainError("Supplier not found.", 404);
    supplier.status = "Inactive";
    await supplier.save();
    await createAudit(
      "supplier",
      recordId,
      "Supplier deactivated",
      "Jordan Davis",
      supplier.name,
    );
    return supplier.toObject();
  }
  if (resource === "catalog") {
    const item = await CatalogItem.findById(recordId);
    if (!item) throw new DomainError("Catalog item not found.", 404);
    item.status = "Archived";
    await item.save();
    await createAudit(
      "catalog",
      recordId,
      "Catalog item archived",
      "Jordan Davis",
      item.name,
    );
    return item.toObject();
  }
  throw new DomainError(
    "Only suppliers and catalog items can be archived.",
    405,
  );
}
