import { model, models, Schema } from "mongoose";
export interface SupplierRecord {
  _id: string;
  supplierNumber: string;
  name: string;
  category: string;
  status: "Active" | "Pending review" | "Inactive";
  email: string;
  location: string;
  contactName: string;
  paymentTerms: string;
  risk: "Low" | "Medium" | "High";
  rating: number;
  spendYtd: number;
  notes?: string;
}
const schema = new Schema<SupplierRecord>(
  {
    _id: { type: String },
    supplierNumber: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    status: {
      type: String,
      enum: ["Active", "Pending review", "Inactive"],
      default: "Active",
    },
    email: { type: String, required: true },
    location: { type: String, required: true },
    contactName: { type: String, required: true },
    paymentTerms: { type: String, default: "Net 30" },
    risk: { type: String, enum: ["Low", "Medium", "High"], default: "Low" },
    rating: { type: Number, min: 0, max: 5, default: 4 },
    spendYtd: { type: Number, min: 0, default: 0 },
    notes: String,
  },
  { timestamps: true },
);
schema.index({ name: "text", supplierNumber: "text", category: "text" });
export const Supplier =
  models.Supplier ?? model<SupplierRecord>("Supplier", schema);
