import { model, models, Schema } from "mongoose";
export interface InvoiceRecord {
  _id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  poNumber: string;
  amount: number;
  invoiceDate: string;
  dueDate: string;
  matchStatus: "Matched" | "Variance" | "Unmatched";
  status: "New" | "In review" | "Approved" | "On hold" | "Paid (simulated)";
  description: string;
  assignedTo: string;
}
const schema = new Schema<InvoiceRecord>(
  {
    _id: { type: String },
    invoiceNumber: { type: String, required: true, unique: true },
    supplierId: { type: String, required: true },
    supplierName: { type: String, required: true },
    poNumber: { type: String, default: "—" },
    amount: { type: Number, min: 0, required: true },
    invoiceDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    matchStatus: {
      type: String,
      enum: ["Matched", "Variance", "Unmatched"],
      default: "Unmatched",
    },
    status: {
      type: String,
      enum: ["New", "In review", "Approved", "On hold", "Paid (simulated)"],
      default: "New",
    },
    description: { type: String, default: "" },
    assignedTo: { type: String, default: "Unassigned" },
  },
  { timestamps: true },
);
schema.index({ invoiceNumber: 1, status: 1, matchStatus: 1 });
export const Invoice =
  models.Invoice ?? model<InvoiceRecord>("Invoice", schema);
