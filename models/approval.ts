import { model, models, Schema } from "mongoose";
export interface ApprovalRecord {
  _id: string;
  requisitionId: string;
  requestNumber: string;
  approver: string;
  state: "Pending" | "Approved" | "Rejected";
  comment: string;
  actedAt?: string;
}
const schema = new Schema<ApprovalRecord>(
  {
    _id: { type: String },
    requisitionId: { type: String, required: true },
    requestNumber: { type: String, required: true },
    approver: { type: String, required: true },
    state: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    comment: { type: String, default: "" },
    actedAt: String,
  },
  { timestamps: true },
);
schema.index({ requisitionId: 1 }, { unique: true });
schema.index({ state: 1, createdAt: -1 });
export const Approval =
  models.Approval ?? model<ApprovalRecord>("Approval", schema);
