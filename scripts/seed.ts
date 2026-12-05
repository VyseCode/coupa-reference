import { connectDB } from "../lib/db";
import {
  suppliers,
  catalogItems,
  requisitions,
  purchaseOrders,
  invoices,
  budgets,
  approvals,
  auditEvents,
} from "../lib/fixtures";
import { Supplier } from "../models/supplier";
import { CatalogItem } from "../models/catalog-item";
import { Requisition } from "../models/requisition";
import { PurchaseOrder } from "../models/purchase-order";
import { Invoice } from "../models/invoice";
import { Budget } from "../models/budget";
import { Approval } from "../models/approval";
import { AuditEvent } from "../models/audit-event";

async function seedCollection<T extends { _id: string }>(
  model: {
    updateOne: (
      filter: object,
      update: object,
      options: object,
    ) => Promise<unknown>;
  },
  records: T[],
) {
  for (const record of records)
    await model.updateOne(
      { _id: record._id },
      { $setOnInsert: record },
      { upsert: true },
    );
}
async function main() {
  await connectDB();
  await Promise.all([
    seedCollection(Supplier, suppliers),
    seedCollection(CatalogItem, catalogItems),
    seedCollection(Requisition, requisitions),
    seedCollection(PurchaseOrder, purchaseOrders),
    seedCollection(Invoice, invoices),
    seedCollection(Budget, budgets),
    seedCollection(Approval, approvals),
    seedCollection(AuditEvent, auditEvents),
  ]);
  const counts = await Promise.all([
    Supplier.countDocuments(),
    CatalogItem.countDocuments(),
    Requisition.countDocuments(),
    PurchaseOrder.countDocuments(),
    Invoice.countDocuments(),
    Budget.countDocuments(),
    Approval.countDocuments(),
    AuditEvent.countDocuments(),
  ]);
  console.log(
    JSON.stringify(
      {
        suppliers: counts[0],
        catalog: counts[1],
        requisitions: counts[2],
        purchaseOrders: counts[3],
        invoices: counts[4],
        budgets: counts[5],
        approvals: counts[6],
        audit: counts[7],
      },
      null,
      2,
    ),
  );
  await (await import("mongoose")).default.disconnect();
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
