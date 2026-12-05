import type { SupplierRecord } from "@/models/supplier";
import type { CatalogItemRecord } from "@/models/catalog-item";
import type { RequisitionRecord } from "@/models/requisition";
import type { PurchaseOrderRecord } from "@/models/purchase-order";
import type { InvoiceRecord } from "@/models/invoice";
import type { BudgetRecord } from "@/models/budget";
import type { ApprovalRecord } from "@/models/approval";
import type { AuditEventRecord } from "@/models/audit-event";
export type ApprovalView = ApprovalRecord & {
  requisition: RequisitionRecord | null;
};
export interface WorkspaceData {
  suppliers: SupplierRecord[];
  catalog: CatalogItemRecord[];
  requisitions: RequisitionRecord[];
  purchaseOrders: PurchaseOrderRecord[];
  invoices: InvoiceRecord[];
  budgets: BudgetRecord[];
  approvals: ApprovalView[];
  audit: AuditEventRecord[];
  summary: {
    committedSpend: number;
    budgetAvailable: number;
    pendingRequisitions: number;
    pendingApprovals: number;
    openInvoices: number;
    poCount: number;
  };
}
