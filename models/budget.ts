import { model, models, Schema } from "mongoose";
export interface BudgetRecord {
  _id: string;
  budgetName: string;
  department: string;
  owner: string;
  period: string;
  allocated: number;
  committed: number;
  status: "On track" | "Watch" | "Over budget";
}
const schema = new Schema<BudgetRecord>(
  {
    _id: { type: String },
    budgetName: { type: String, required: true },
    department: { type: String, required: true },
    owner: { type: String, required: true },
    period: { type: String, required: true },
    allocated: { type: Number, min: 0, required: true },
    committed: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ["On track", "Watch", "Over budget"],
      default: "On track",
    },
  },
  { timestamps: true },
);
schema.index({ department: 1, period: 1 });
export const Budget = models.Budget ?? model<BudgetRecord>("Budget", schema);
