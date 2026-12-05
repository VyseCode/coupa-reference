import { model, models, Schema } from "mongoose";
export interface AuditEventRecord {
  _id: string;
  entityType: string;
  entityId: string;
  action: string;
  actor: string;
  details: string;
  occurredAt: string;
}
const schema = new Schema<AuditEventRecord>(
  {
    _id: { type: String },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
    action: { type: String, required: true },
    actor: { type: String, required: true },
    details: { type: String, default: "" },
    occurredAt: { type: String, required: true },
  },
  { timestamps: true },
);
schema.index({ entityType: 1, entityId: 1, occurredAt: -1 });
export const AuditEvent =
  models.AuditEvent ?? model<AuditEventRecord>("AuditEvent", schema);
