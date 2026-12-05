import { model, models, Schema } from "mongoose";
export type RequestStatus =
  | "Draft"
  | "Pending approval"
  | "Approved"
  | "Rejected"
  | "Cancelled"
  | "PO created";
export interface RequisitionLine {
  catalogItemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
}
export interface RequisitionRecord {
  _id: string;
  requestNumber: string;
  title: string;
  description: string;
  requester: string;
  department: string;
  costCenter: string;
  supplierId: string;
  supplierName: string;
  items: RequisitionLine[];
  amount: number;
  status: RequestStatus;
  budgetId: string;
  submittedAt?: string;
  approvedAt?: string;
  rejectionReason?: string;
  poId?: string;
}
const lineSchema = new Schema<RequisitionLine>(
  {
    catalogItemId: { type: String, required: true },
    itemName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);
const schema = new Schema<RequisitionRecord>(
  {
    _id: { type: String },
    requestNumber: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    requester: { type: String, required: true },
    department: { type: String, required: true },
    costCenter: { type: String, required: true },
    supplierId: { type: String, required: true },
    supplierName: { type: String, required: true },
    items: { type: [lineSchema], required: true },
    amount: { type: Number, min: 0, required: true },
    status: {
      type: String,
      enum: [
        "Draft",
        "Pending approval",
        "Approved",
        "Rejected",
        "Cancelled",
        "PO created",
      ],
      default: "Draft",
    },
    budgetId: { type: String, required: true },
    submittedAt: String,
    approvedAt: String,
    rejectionReason: String,
    poId: String,
  },
  { timestamps: true },
);
schema.index({ requestNumber: 1, status: 1, department: 1 });
export const Requisition =
  models.Requisition ?? model<RequisitionRecord>("Requisition", schema);
