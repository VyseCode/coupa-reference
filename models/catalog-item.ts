import { model, models, Schema } from "mongoose";
export interface CatalogItemRecord {
  _id: string;
  sku: string;
  name: string;
  category: string;
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  unit: string;
  status: "Available" | "Out of stock" | "Archived";
  description: string;
}
const schema = new Schema<CatalogItemRecord>(
  {
    _id: { type: String },
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    supplierId: { type: String, required: true },
    supplierName: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "each" },
    status: {
      type: String,
      enum: ["Available", "Out of stock", "Archived"],
      default: "Available",
    },
    description: { type: String, default: "" },
  },
  { timestamps: true },
);
schema.index({ name: "text", sku: "text", category: "text" });
export const CatalogItem =
  models.CatalogItem ?? model<CatalogItemRecord>("CatalogItem", schema);
