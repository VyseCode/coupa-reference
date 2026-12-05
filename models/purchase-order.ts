import { model, models, Schema } from "mongoose";
import type { RequisitionLine } from "./requisition";
export interface PurchaseOrderRecord {
  _id: string;
  poNumber: string;
  requisitionId: string;
  requestNumber: string;
  supplierId: string;
  supplierName: string;
  amount: number;
  department: string;
  status: "Issued" | "Received" | "Closed" | "Cancelled";
  items: RequisitionLine[];
  issuedAt: string;
}
const lineSchema = new Schema<RequisitionLine>(
  {
    catalogItemId: String,
    itemName: String,
    quantity: Number,
    unitPrice: Number,
  },
  { _id: false },
);
const schema = new Schema<PurchaseOrderRecord>(
  {
    _id: { type: String },
    poNumber: { type: String, required: true, unique: true },
    requisitionId: { type: String, required: true, unique: true },
    requestNumber: { type: String, required: true },
    supplierId: { type: String, required: true },
    supplierName: { type: String, required: true },
    amount: { type: Number, min: 0, required: true },
    department: { type: String, required: true },
    status: {
      type: String,
      enum: ["Issued", "Received", "Closed", "Cancelled"],
      default: "Issued",
    },
    items: { type: [lineSchema], default: [] },
    issuedAt: { type: String, required: true },
  },
  { timestamps: true },
);
export const PurchaseOrder =
  models.PurchaseOrder ?? model<PurchaseOrderRecord>("PurchaseOrder", schema);
