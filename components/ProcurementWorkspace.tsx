"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import type { WorkspaceData } from "@/types/workspace";
import type { SupplierRecord } from "@/models/supplier";
import type { CatalogItemRecord } from "@/models/catalog-item";
import type { RequisitionRecord } from "@/models/requisition";
import type { BudgetRecord } from "@/models/budget";

type ViewKey =
  | "overview"
  | "requisitions"
  | "purchase-orders"
  | "invoices"
  | "suppliers"
  | "catalog"
  | "sourcing"
  | "approvals"
  | "budgets"
  | "analytics"
  | "audit";
type ModalKey =
  | "request"
  | "supplier"
  | "catalog"
  | "invoice"
  | "budget"
  | "reject"
  | "budget-owner"
  | "invoice-owner"
  | null;
type ActionName =
  | "submit"
  | "approve"
  | "reject"
  | "cancel"
  | "create-po"
  | "assign"
  | "review"
  | "hold"
  | "match"
  | "update-status"
  | "receive-po"
  | "close-po";
const navigation: {
  title: string;
  items: { key: ViewKey; label: string; icon: string }[];
}[] = [
  {
    title: "WORKSPACE",
    items: [
      { key: "overview", label: "Overview", icon: "⌂" },
      { key: "requisitions", label: "Requisitions", icon: "▤" },
      { key: "purchase-orders", label: "Purchase orders", icon: "▣" },
      { key: "invoices", label: "Invoices", icon: "▧" },
    ],
  },
  {
    title: "SUPPLIERS & SOURCING",
    items: [
      { key: "suppliers", label: "Suppliers", icon: "◉" },
      { key: "catalog", label: "Catalog", icon: "▦" },
      { key: "sourcing", label: "Sourcing events", icon: "↗" },
    ],
  },
  {
    title: "MANAGE",
    items: [
      { key: "approvals", label: "Approvals", icon: "✓" },
      { key: "budgets", label: "Budgets", icon: "◫" },
      { key: "analytics", label: "Spend analytics", icon: "▥" },
      { key: "audit", label: "Audit trail", icon: "◷" },
    ],
  },
];
const viewTitles: Record<ViewKey, string> = {
  overview: "Overview",
  requisitions: "Requisitions",
  "purchase-orders": "Purchase orders",
  invoices: "Invoice queue",
  suppliers: "Suppliers",
  catalog: "Catalog",
  sourcing: "Sourcing events",
  approvals: "Approval inbox",
  budgets: "Budgets",
  analytics: "Spend analytics",
  audit: "Audit trail",
};
const emptyData: WorkspaceData = {
  suppliers: [],
  catalog: [],
  requisitions: [],
  purchaseOrders: [],
  invoices: [],
  budgets: [],
  approvals: [],
  audit: [],
  summary: {
    committedSpend: 0,
    budgetAvailable: 0,
    pendingRequisitions: 0,
    pendingApprovals: 0,
    openInvoices: 0,
    poCount: 0,
  },
};
const sourcingEvents = [
  {
    id: "evt-cloud",
    title: "Managed cloud services RFP",
    type: "Request for proposal",
    status: "Collecting responses",
    owner: "Priya Shah",
    due: "Dec 18, 2026",
    suppliers: 4,
    description:
      "Fictional sourcing event for managed cloud support. Vendor responses are illustrative and are not sent externally.",
  },
  {
    id: "evt-people",
    title: "Employee experience tools RFI",
    type: "Request for information",
    status: "Draft",
    owner: "Sofia Patel",
    due: "Jan 08, 2027",
    suppliers: 6,
    description:
      "Explore fictional employee experience products for a future planning cycle.",
  },
  {
    id: "evt-office",
    title: "Workplace refresh quote request",
    type: "Request for quote",
    status: "Evaluation",
    owner: "Oliver Brooks",
    due: "Dec 12, 2026",
    suppliers: 3,
    description: "Compare illustrative quotes for an office equipment refresh.",
  },
];
const owners = [
  "Unassigned",
  "Jordan Davis",
  "Maya Chen",
  "Priya Shah",
  "Sofia Patel",
  "Oliver Brooks",
  "Noah Williams",
  "Aria Thompson",
  "Lucas Moore",
];
const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);
const shortMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value || 0);
const dateText = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "—";
function tone(value: string) {
  const text = value.toLowerCase();
  if (
    text.includes("approved") ||
    text.includes("active") ||
    text.includes("matched") ||
    text.includes("received") ||
    text.includes("on track") ||
    text.includes("closed")
  )
    return "green";
  if (
    text.includes("pending") ||
    text.includes("draft") ||
    text.includes("new") ||
    text.includes("review") ||
    text.includes("watch") ||
    text.includes("variance") ||
    text.includes("collecting") ||
    text.includes("evaluation")
  )
    return "amber";
  if (
    text.includes("reject") ||
    text.includes("cancel") ||
    text.includes("hold") ||
    text.includes("over budget") ||
    text.includes("high") ||
    text.includes("unmatched") ||
    text.includes("inactive")
  )
    return "red";
  return "gray";
}
function StatusChip({ value }: { value: string }) {
  return (
    <span className={"status status-" + tone(value)}>
      <i />
      {value}
    </span>
  );
}
function TableFrame({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel data-panel">
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">▤</span>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}
async function apiJson<T>(
  url: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = (await response.json()) as T & { error?: string };
  if (!response.ok)
    throw new Error(payload.error || "The request did not complete.");
  return payload as T;
}
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}
function exportCsv(filename: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const quote = String.fromCharCode(34);
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((key) => {
          const value = String(row[key] ?? "").replaceAll(quote, quote + quote);
          return quote + value + quote;
        })
        .join(","),
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function ProcurementWorkspace() {
  const [view, setView] = useState<ViewKey>("overview");
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showDemoBanner, setShowDemoBanner] = useState(true);
  const [modal, setModal] = useState<ModalKey>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [editId, setEditId] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [selectedEventId, setSelectedEventId] = useState("");
  const [savedEvents, setSavedEvents] = useState<string[]>([]);
  const reload = useCallback(async () => {
    setRefreshing(true);
    try {
      const result = await apiJson<WorkspaceData>("/api/dashboard");
      setWorkspace(result);
      setLoadError("");
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load the workspace.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => void reload(), 0);
    return () => window.clearTimeout(timer);
  }, [reload]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);
  const data = workspace ?? emptyData;
  const selectedRequest =
    data.requisitions.find((item) => item._id === selectedRequestId) ?? null;
  const selectedSupplier =
    data.suppliers.find((item) => item._id === selectedSupplierId) ?? null;
  const selectedInvoice =
    data.invoices.find((item) => item._id === selectedInvoiceId) ?? null;
  const selectedEvent =
    sourcingEvents.find((item) => item.id === selectedEventId) ?? null;
  const pendingApprovals = data.approvals.filter(
    (item) => item.state === "Pending",
  );
  const allAllocated = data.budgets.reduce(
    (sum, item) => sum + item.allocated,
    0,
  );
  const allCommitted = data.budgets.reduce(
    (sum, item) => sum + item.committed,
    0,
  );
  const budgetUse = allAllocated
    ? Math.min(100, Math.round((allCommitted / allAllocated) * 100))
    : 0;
  const visible = <T,>(items: T[]): T[] =>
    items.filter((item) => {
      const itemStatus =
        typeof item === "object" && item !== null && "status" in item
          ? String((item as unknown as { status?: string }).status ?? "")
          : "";
      return (
        (!statusFilter || itemStatus === statusFilter) &&
        (!search ||
          JSON.stringify(item).toLowerCase().includes(search.toLowerCase()))
      );
    });
  const activeProduct = data.catalog.find((item) => item._id === form.itemId);
  const requestLineAmount = activeProduct
    ? Number(form.quantity || 1) * activeProduct.unitPrice
    : 0;
  const changeView = (next: ViewKey) => {
    setView(next);
    setStatusFilter("");
    setSearch("");
    setSelectedRequestId("");
    setSelectedSupplierId("");
    setSelectedInvoiceId("");
    setSelectedEventId("");
  };
  const openForm = (
    next: Exclude<ModalKey, null>,
    initial: Record<string, string> = {},
    recordId = "",
  ) => {
    setFormError("");
    setForm(initial);
    setEditId(recordId);
    setModal(next);
  };
  const runMutation = async (
    work: () => Promise<unknown>,
    success: string,
    closeModal = true,
  ) => {
    if (saving) return;
    setSaving(true);
    setFormError("");
    try {
      await work();
      await reload();
      setNotice(success);
      if (closeModal) setModal(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "The action could not be completed.";
      setFormError(message);
      setLoadError(message);
    } finally {
      setSaving(false);
    }
  };
  const requestAction = (
    id: string,
    action: ActionName,
    details: Record<string, string> = {},
    success = "Request updated.",
  ) =>
    runMutation(
      () =>
        apiJson("/api/requisitions/" + id, "PATCH", {
          action,
          actor: "Jordan Davis",
          ...details,
        }),
      success,
      false,
    );
  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const intent = submitter?.value ?? "save";
    setFormError("");
    if (modal === "reject") {
      if (!selectedRequestId || !form.comment?.trim()) {
        setFormError("Add a short reason before returning this request.");
        return;
      }
      await runMutation(
        () =>
          apiJson("/api/requisitions/" + selectedRequestId, "PATCH", {
            action: "reject",
            actor: "Jordan Davis",
            comment: form.comment,
          }),
        "Request returned for changes.",
      );
      return;
    }
    if (modal === "budget-owner") {
      if (!form.owner) {
        setFormError("Choose a budget owner.");
        return;
      }
      await runMutation(
        () =>
          apiJson("/api/budgets/" + editId, "PATCH", {
            action: "assign",
            actor: "Jordan Davis",
            owner: form.owner,
          }),
        "Budget owner updated.",
      );
      return;
    }
    if (modal === "invoice-owner") {
      if (!form.owner) {
        setFormError("Choose an invoice owner.");
        return;
      }
      await runMutation(
        () =>
          apiJson("/api/invoices/" + editId, "PATCH", {
            action: "assign",
            actor: "Jordan Davis",
            owner: form.owner,
          }),
        "Invoice assigned.",
      );
      return;
    }
    if (modal === "request") {
      const supplier = data.suppliers.find(
        (item) => item._id === form.supplierId,
      );
      const product = data.catalog.find((item) => item._id === form.itemId);
      if (!supplier || !product) {
        setFormError(
          "Choose an active supplier and an available catalog item.",
        );
        return;
      }
      const payload = {
        title: form.title,
        description: form.description ?? "",
        requester: form.requester,
        department: form.department,
        costCenter: form.costCenter,
        supplierId: supplier._id,
        supplierName: supplier.name,
        items: [
          {
            catalogItemId: product._id,
            itemName: product.name,
            quantity: Number(form.quantity),
            unitPrice: product.unitPrice,
          },
        ],
        budgetId: form.budgetId,
      };
      await runMutation(
        async () => {
          const created = await apiJson<{ data: RequisitionRecord }>(
            "/api/requisitions",
            "POST",
            payload,
          );
          if (intent === "submit")
            await apiJson("/api/requisitions/" + created.data._id, "PATCH", {
              action: "submit",
              actor: form.requester,
            });
        },
        intent === "submit"
          ? "Request submitted for approval."
          : "Draft requisition saved.",
      );
      return;
    }
    if (modal === "supplier") {
      const payload = {
        supplierNumber: form.supplierNumber,
        name: form.name,
        category: form.category,
        status: form.status || "Active",
        email: form.email,
        location: form.location,
        contactName: form.contactName,
        paymentTerms: form.paymentTerms || "Net 30",
        risk: form.risk || "Low",
        rating: Number(form.rating || 4),
        spendYtd: Number(form.spendYtd || 0),
        notes: form.notes || "",
      };
      await runMutation(
        () =>
          apiJson(
            editId ? "/api/suppliers/" + editId : "/api/suppliers",
            editId ? "PATCH" : "POST",
            payload,
          ),
        editId
          ? "Supplier details updated."
          : "Supplier added to the workspace.",
      );
      return;
    }
    if (modal === "catalog") {
      const supplier = data.suppliers.find(
        (item) => item._id === form.supplierId,
      );
      if (!supplier) {
        setFormError("Choose an existing supplier.");
        return;
      }
      const payload = {
        sku: form.sku,
        name: form.name,
        category: form.category,
        supplierId: supplier._id,
        supplierName: supplier.name,
        unitPrice: Number(form.unitPrice),
        unit: form.unit || "each",
        status: form.status || "Available",
        description: form.description || "",
      };
      await runMutation(
        () =>
          apiJson(
            editId ? "/api/catalog/" + editId : "/api/catalog",
            editId ? "PATCH" : "POST",
            payload,
          ),
        editId ? "Catalog item updated." : "Catalog item added.",
      );
      return;
    }
    if (modal === "invoice") {
      const supplier = data.suppliers.find(
        (item) => item._id === form.supplierId,
      );
      if (!supplier) {
        setFormError("Choose an existing supplier.");
        return;
      }
      const payload = {
        invoiceNumber: form.invoiceNumber,
        supplierId: supplier._id,
        supplierName: supplier.name,
        poNumber: form.poNumber || "—",
        amount: Number(form.amount),
        invoiceDate: form.invoiceDate,
        dueDate: form.dueDate,
        matchStatus: "Unmatched",
        status: "New",
        description: form.description || "",
        assignedTo: "Unassigned",
      };
      await runMutation(
        () => apiJson("/api/invoices", "POST", payload),
        "Invoice metadata added to the review queue.",
      );
      return;
    }
    if (modal === "budget") {
      const payload = {
        budgetName: form.budgetName,
        department: form.department,
        owner: form.owner,
        period: form.period,
        allocated: Number(form.allocated),
        committed: Number(form.committed || 0),
        status: form.status || "On track",
      };
      await runMutation(
        () =>
          apiJson(
            editId ? "/api/budgets/" + editId : "/api/budgets",
            editId ? "PATCH" : "POST",
            payload,
          ),
        editId ? "Budget updated." : "Budget created.",
      );
    }
  };
  const setField = (name: string, value: string) =>
    setForm((current) => ({ ...current, [name]: value }));
  const startNewRequest = () => {
    const supplier = data.suppliers.find((item) => item.status === "Active");
    const product = data.catalog.find(
      (item) =>
        item.status === "Available" &&
        (!supplier || item.supplierId === supplier._id),
    );
    openForm("request", {
      title: "",
      description: "",
      requester: "Jordan Davis",
      department: "Engineering",
      costCenter: "ENG-120",
      supplierId: supplier?._id ?? "",
      itemId: product?._id ?? "",
      quantity: "1",
      budgetId:
        data.budgets.find((item) => item.department === "Engineering")?._id ??
        data.budgets[0]?._id ??
        "",
    });
  };
  const startSupplier = (record?: SupplierRecord) =>
    openForm(
      "supplier",
      record
        ? {
            supplierNumber: record.supplierNumber,
            name: record.name,
            category: record.category,
            status: record.status,
            email: record.email,
            location: record.location,
            contactName: record.contactName,
            paymentTerms: record.paymentTerms,
            risk: record.risk,
            rating: String(record.rating),
            spendYtd: String(record.spendYtd),
            notes: record.notes ?? "",
          }
        : {
            supplierNumber: "",
            name: "",
            category: "",
            status: "Active",
            email: "",
            location: "",
            contactName: "",
            paymentTerms: "Net 30",
            risk: "Low",
            rating: "4.0",
            spendYtd: "0",
            notes: "",
          },
      record?._id ?? "",
    );
  const startCatalog = (record?: CatalogItemRecord) =>
    openForm(
      "catalog",
      record
        ? {
            sku: record.sku,
            name: record.name,
            category: record.category,
            supplierId: record.supplierId,
            unitPrice: String(record.unitPrice),
            unit: record.unit,
            status: record.status,
            description: record.description,
          }
        : {
            sku: "",
            name: "",
            category: "",
            supplierId:
              data.suppliers.find((item) => item.status === "Active")?._id ??
              "",
            unitPrice: "0",
            unit: "each",
            status: "Available",
            description: "",
          },
      record?._id ?? "",
    );
  const startBudget = (record?: BudgetRecord) =>
    openForm(
      "budget",
      record
        ? {
            budgetName: record.budgetName,
            department: record.department,
            owner: record.owner,
            period: record.period,
            allocated: String(record.allocated),
            committed: String(record.committed),
            status: record.status,
          }
        : {
            budgetName: "",
            department: "",
            owner: "Jordan Davis",
            period: "FY 2026",
            allocated: "0",
            committed: "0",
            status: "On track",
          },
      record?._id ?? "",
    );
  const runInvoiceAction = (
    id: string,
    action: ActionName,
    success: string,
    extra: Record<string, string> = {},
  ) =>
    runMutation(
      () =>
        apiJson("/api/invoices/" + id, "PATCH", {
          action,
          actor: "Jordan Davis",
          ...extra,
        }),
      success,
      false,
    );
  const archiveRecord = (
    resource: "suppliers" | "catalog",
    id: string,
    name: string,
  ) =>
    runMutation(
      () => apiJson("/api/" + resource + "/" + id, "DELETE"),
      name + " archived.",
      false,
    );
  const exportView = () => {
    let rows: Record<string, string | number>[] = [];
    if (view === "suppliers")
      rows = data.suppliers.map((item) => ({
        supplier: item.name,
        number: item.supplierNumber,
        category: item.category,
        status: item.status,
        contact: item.contactName,
        email: item.email,
        spendYtd: item.spendYtd,
      }));
    else if (view === "catalog")
      rows = data.catalog.map((item) => ({
        sku: item.sku,
        name: item.name,
        supplier: item.supplierName,
        category: item.category,
        price: item.unitPrice,
        status: item.status,
      }));
    else if (view === "requisitions")
      rows = data.requisitions.map((item) => ({
        request: item.requestNumber,
        title: item.title,
        requester: item.requester,
        department: item.department,
        amount: item.amount,
        status: item.status,
      }));
    else if (view === "purchase-orders")
      rows = data.purchaseOrders.map((item) => ({
        po: item.poNumber,
        request: item.requestNumber,
        supplier: item.supplierName,
        amount: item.amount,
        status: item.status,
      }));
    else if (view === "invoices")
      rows = data.invoices.map((item) => ({
        invoice: item.invoiceNumber,
        supplier: item.supplierName,
        po: item.poNumber,
        amount: item.amount,
        match: item.matchStatus,
        status: item.status,
      }));
    else if (view === "budgets")
      rows = data.budgets.map((item) => ({
        budget: item.budgetName,
        department: item.department,
        owner: item.owner,
        allocated: item.allocated,
        committed: item.committed,
      }));
    else if (view === "approvals")
      rows = pendingApprovals.map((item) => ({
        request: item.requestNumber,
        approver: item.approver,
        state: item.state,
        comment: item.comment,
      }));
    else if (view === "sourcing")
      rows = sourcingEvents.map((item) => ({
        event: item.title,
        type: item.type,
        status: item.status,
        owner: item.owner,
        due: item.due,
      }));
    else if (view === "analytics")
      rows = categoryRows.map((item) => ({
        department: item.name,
        committed: item.amount,
        allocated: item.allocated,
      }));
    else
      rows = data.audit.map((item) => ({
        date: item.occurredAt,
        entity: item.entityType,
        action: item.action,
        actor: item.actor,
        details: item.details,
      }));
    exportCsv(view + "-demo.csv", rows);
    setNotice(
      rows.length ? "CSV export downloaded." : "There are no rows to export.",
    );
  };
  const activeStatusOptions =
    view === "requisitions"
      ? [
          "Draft",
          "Pending approval",
          "Approved",
          "Rejected",
          "Cancelled",
          "PO created",
        ]
      : view === "suppliers"
        ? ["Active", "Pending review", "Inactive"]
        : view === "catalog"
          ? ["Available", "Out of stock", "Archived"]
          : view === "purchase-orders"
            ? ["Issued", "Received", "Closed", "Cancelled"]
            : view === "invoices"
              ? ["New", "In review", "Approved", "On hold", "Paid (simulated)"]
              : view === "budgets"
                ? ["On track", "Watch", "Over budget"]
                : [];
  const requestRows = visible(data.requisitions).slice(
    0,
    view === "overview" ? 5 : 200,
  );
  const chartColors = ["#c62828", "#3978aa", "#d5a744", "#62a37e", "#a6afb6"];
  const categoryRows = data.budgets.map((item, index) => ({
    name: item.department,
    amount: item.committed,
    color: chartColors[index % chartColors.length],
    allocated: item.allocated,
  }));
  const categoryTotal = categoryRows.reduce(
    (sum, item) => sum + item.amount,
    0,
  );
  const chartStops = categoryRows.map((item, index) => {
    const from = categoryRows
      .slice(0, index)
      .reduce(
        (sum, row) =>
          sum + (categoryTotal ? (row.amount / categoryTotal) * 100 : 0),
        0,
      );
    const to = from + (categoryTotal ? (item.amount / categoryTotal) * 100 : 0);
    return item.color + " " + from + "% " + to + "%";
  });
  const chartBackground =
    "conic-gradient(" +
    (chartStops.length ? chartStops.join(", ") : "#e5e8ea 0 100%") +
    ")";
  const performRequestAction = (id: string, action: ActionName) => {
    if (action === "reject") {
      setSelectedRequestId(id);
      openForm("reject", { comment: "" });
      return;
    }
    const text =
      action === "approve"
        ? "Request approved."
        : action === "submit"
          ? "Request submitted for approval."
          : action === "create-po"
            ? "Purchase order created."
            : action === "cancel"
              ? "Request cancelled."
              : "Request updated.";
    void requestAction(id, action, {}, text);
  };
  const actionButtons = (request: RequisitionRecord) => (
    <div className="inline-actions">
      {request.status === "Pending approval" && (
        <>
          <button
            className="button button-primary button-compact"
            disabled={saving}
            onClick={() => performRequestAction(request._id, "approve")}
          >
            Approve
          </button>
          <button
            className="button button-secondary button-compact"
            disabled={saving}
            onClick={() => performRequestAction(request._id, "reject")}
          >
            Return
          </button>
        </>
      )}
      {(request.status === "Draft" || request.status === "Rejected") && (
        <button
          className="button button-secondary button-compact"
          disabled={saving}
          onClick={() => performRequestAction(request._id, "submit")}
        >
          Submit
        </button>
      )}
      {(request.status === "Draft" ||
        request.status === "Rejected" ||
        request.status === "Pending approval") && (
        <button
          className="icon-button"
          aria-label="Cancel requisition"
          title="Cancel request"
          disabled={saving}
          onClick={() => performRequestAction(request._id, "cancel")}
        >
          ×
        </button>
      )}
      {request.status === "Approved" && (
        <button
          className="button button-primary button-compact"
          disabled={saving}
          onClick={() => performRequestAction(request._id, "create-po")}
        >
          Create PO
        </button>
      )}
      {request.status === "PO created" && (
        <span className="subtle">PO issued</span>
      )}
    </div>
  );
  const content = () => {
    if (view === "overview")
      return (
        <>
          <section className="metric-grid">
            <article className="metric-card">
              <div className="metric-top">
                <span>Committed spend</span>
                <span className="metric-icon icon-red">↗</span>
              </div>
              <div className="metric-value">
                {shortMoney(data.summary.committedSpend)}
              </div>
              <div className="metric-foot">
                <span className="trend-up">
                  Across {data.purchaseOrders.length} issued POs
                </span>
                <span className="metric-period">FY 2026</span>
              </div>
              <div className="sparkline">
                {[8, 12, 10, 15, 12, 18, 14, 17, 13, 21, 17, 24].map(
                  (height, index) => (
                    <i key={index} style={{ height: height + "px" }} />
                  ),
                )}
              </div>
            </article>
            <article className="metric-card">
              <div className="metric-top">
                <span>Open requisitions</span>
                <span className="metric-icon icon-amber">▤</span>
              </div>
              <div className="metric-value">
                {
                  data.requisitions.filter((item) =>
                    ["Draft", "Pending approval"].includes(item.status),
                  ).length
                }
              </div>
              <div className="metric-foot">
                <span className="metric-highlight">
                  {pendingApprovals.length} waiting in approval inbox
                </span>
                <span className="metric-period">All teams</span>
              </div>
              <div className="mini-progress">
                <span
                  style={{
                    width:
                      Math.min(
                        100,
                        Math.max(14, data.requisitions.length * 8),
                      ) + "%",
                  }}
                />
              </div>
            </article>
            <article className="metric-card">
              <div className="metric-top">
                <span>Pending approvals</span>
                <span className="metric-icon icon-blue">✓</span>
              </div>
              <div className="metric-value">{pendingApprovals.length}</div>
              <div className="metric-foot">
                <span>Approval inbox</span>
                <span className="metric-period">
                  {pendingApprovals.length ? "Action needed" : "All clear"}
                </span>
              </div>
              <div className="approval-avatars">
                {pendingApprovals.slice(0, 3).map((item) => (
                  <span className="avatar avatar-blue" key={item._id}>
                    {initials(item.approver)}
                  </span>
                ))}
                {pendingApprovals.length > 3 && (
                  <span className="avatar avatar-more">
                    +{pendingApprovals.length - 3}
                  </span>
                )}
              </div>
            </article>
            <article className="metric-card">
              <div className="metric-top">
                <span>Budget available</span>
                <span className="metric-icon icon-green">◫</span>
              </div>
              <div className="metric-value">
                {shortMoney(data.summary.budgetAvailable)}
              </div>
              <div className="metric-foot">
                <span>of {shortMoney(allAllocated)} allocated</span>
                <span className="metric-period">{budgetUse}% used</span>
              </div>
              <div className="mini-progress budget-progress">
                <span style={{ width: budgetUse + "%" }} />
              </div>
            </article>
          </section>
          <section className="content-grid">
            <TableFrame
              title="Recent requisitions"
              description="Track purchase requests across your organization"
              action={
                <button
                  className="text-button"
                  onClick={() => changeView("requisitions")}
                >
                  View all <span>→</span>
                </button>
              }
            >
              {requestRows.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>REQUEST</th>
                        <th>REQUESTER</th>
                        <th>DEPARTMENT</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {requestRows.map((item) => (
                        <tr key={item._id}>
                          <td>
                            <button
                              className="link-button"
                              onClick={() => setSelectedRequestId(item._id)}
                            >
                              {item.title}
                            </button>
                            <small className="request-id">
                              {item.requestNumber}
                            </small>
                          </td>
                          <td>
                            <span className="requester">
                              <span className="avatar avatar-small">
                                {initials(item.requester)}
                              </span>
                              {item.requester}
                            </span>
                          </td>
                          <td>{item.department}</td>
                          <td className="amount-cell">{money(item.amount)}</td>
                          <td>
                            <StatusChip value={item.status} />
                          </td>
                          <td>
                            <button
                              className="row-menu"
                              aria-label="View request"
                            >
                              ›
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  title="No requisitions yet"
                  description="Create a fictional purchase request to start a workflow."
                  action={
                    <button
                      className="button button-primary"
                      onClick={startNewRequest}
                    >
                      ＋ New request
                    </button>
                  }
                />
              )}
            </TableFrame>
            <div className="right-rail">
              <TableFrame
                title="Needs your approval"
                description="Requests waiting for your review"
                action={
                  <span className="approval-count">
                    {pendingApprovals.length}
                  </span>
                }
              >
                {pendingApprovals.slice(0, 4).length ? (
                  <div className="approval-list">
                    {pendingApprovals.slice(0, 4).map((item) => {
                      const request = item.requisition;
                      return (
                        <div className="approval-row" key={item._id}>
                          <div className="approval-type type-red">▤</div>
                          <div className="approval-details">
                            <strong>
                              {request?.title ?? item.requestNumber}
                            </strong>
                            <span>
                              {request?.requester ?? "Requester"} ·{" "}
                              {request?.department ?? "—"}
                            </span>
                            <small>
                              {request?.submittedAt
                                ? dateText(request.submittedAt)
                                : "Recently submitted"}
                            </small>
                          </div>
                          <b>{request ? shortMoney(request.amount) : "—"}</b>
                          <button
                            className="row-menu"
                            aria-label="Review approval"
                            onClick={() =>
                              request && setSelectedRequestId(request._id)
                            }
                          >
                            ›
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    title="Nothing waiting"
                    description="New requests that require your review will appear here."
                  />
                )}
                <button
                  className="approval-link"
                  onClick={() => changeView("approvals")}
                >
                  Go to approval inbox <span>→</span>
                </button>
              </TableFrame>
              <TableFrame
                title="Spend by department"
                description="Committed budget · FY 2026"
                action={
                  <button
                    className="text-button"
                    onClick={() => changeView("analytics")}
                  >
                    Details →
                  </button>
                }
              >
                <div className="spend-content">
                  <div
                    className="donut"
                    style={{ background: chartBackground }}
                  >
                    <div>
                      <strong>{shortMoney(categoryTotal)}</strong>
                      <small>Committed</small>
                    </div>
                  </div>
                  <div className="legend">
                    {categoryRows.slice(0, 5).map((item) => (
                      <div key={item.name}>
                        <i style={{ background: item.color }} />
                        <span>{item.name}</span>
                        <b>{shortMoney(item.amount)}</b>
                        <small>
                          {item.allocated
                            ? Math.round((item.amount / item.allocated) * 100)
                            : 0}
                          %
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              </TableFrame>
            </div>
          </section>
        </>
      );
    if (view === "requisitions")
      return (
        <TableFrame
          title="Purchase requests"
          description="Create, submit, and track fictional procurement requests"
          action={
            <button className="button button-primary" onClick={startNewRequest}>
              ＋ New request
            </button>
          }
        >
          {requestRows.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>REQUEST</th>
                    <th>REQUESTER</th>
                    <th>DEPARTMENT</th>
                    <th>SUPPLIER</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {requestRows.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <button
                          className="link-button"
                          onClick={() => setSelectedRequestId(item._id)}
                        >
                          {item.title}
                        </button>
                        <small className="request-id">
                          {item.requestNumber}
                        </small>
                      </td>
                      <td>{item.requester}</td>
                      <td>{item.department}</td>
                      <td>{item.supplierName}</td>
                      <td className="amount-cell">{money(item.amount)}</td>
                      <td>
                        <StatusChip value={item.status} />
                      </td>
                      <td>{actionButtons(item)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No matching requisitions"
              description="Create a request or change the search and status filters."
              action={
                <button
                  className="button button-primary"
                  onClick={startNewRequest}
                >
                  ＋ New request
                </button>
              }
            />
          )}
        </TableFrame>
      );
    if (view === "approvals")
      return (
        <TableFrame
          title="Approval inbox"
          description="Review requests assigned to you. Approvals only update this local demo."
          action={
            <span className="approval-count">
              {pendingApprovals.length} pending
            </span>
          }
        >
          {pendingApprovals.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>REQUEST</th>
                    <th>REQUESTER</th>
                    <th>DEPARTMENT</th>
                    <th>SUBMITTED</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>DECISION</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingApprovals.map((item) => {
                    const request = item.requisition;
                    return (
                      <tr key={item._id}>
                        <td>
                          <button
                            className="link-button"
                            onClick={() =>
                              request && setSelectedRequestId(request._id)
                            }
                          >
                            {request?.title ?? item.requestNumber}
                          </button>
                          <small className="request-id">
                            {item.requestNumber}
                          </small>
                        </td>
                        <td>{request?.requester ?? "—"}</td>
                        <td>{request?.department ?? "—"}</td>
                        <td>{dateText(request?.submittedAt)}</td>
                        <td className="amount-cell">
                          {request ? money(request.amount) : "—"}
                        </td>
                        <td>
                          <StatusChip value={item.state} />
                        </td>
                        <td>{request && actionButtons(request)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="All caught up"
              description="There are no requests waiting for approval."
            />
          )}
        </TableFrame>
      );
    if (view === "purchase-orders")
      return (
        <TableFrame
          title="Purchase orders"
          description="Orders are created from approved requisitions; no orders are transmitted externally."
          action={
            <button className="button button-secondary" onClick={exportView}>
              ⇩ Export
            </button>
          }
        >
          {visible(data.purchaseOrders).length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>PO NUMBER</th>
                    <th>REQUEST</th>
                    <th>SUPPLIER</th>
                    <th>DEPARTMENT</th>
                    <th>ISSUED</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {visible(data.purchaseOrders).map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong className="request-title">
                          {item.poNumber}
                        </strong>
                      </td>
                      <td>{item.requestNumber}</td>
                      <td>{item.supplierName}</td>
                      <td>{item.department}</td>
                      <td>{dateText(item.issuedAt)}</td>
                      <td className="amount-cell">{money(item.amount)}</td>
                      <td>
                        <StatusChip value={item.status} />
                      </td>
                      <td>
                        {item.status === "Issued" ? (
                          <button
                            className="button button-secondary button-compact"
                            disabled={saving}
                            onClick={() =>
                              void runMutation(
                                () =>
                                  apiJson(
                                    "/api/purchase-orders/" + item._id,
                                    "PATCH",
                                    {
                                      action: "receive-po",
                                      actor: "Jordan Davis",
                                    },
                                  ),
                                "Order marked received.",
                                false,
                              )
                            }
                          >
                            Mark received
                          </button>
                        ) : item.status === "Received" ? (
                          <button
                            className="button button-secondary button-compact"
                            disabled={saving}
                            onClick={() =>
                              void runMutation(
                                () =>
                                  apiJson(
                                    "/api/purchase-orders/" + item._id,
                                    "PATCH",
                                    {
                                      action: "close-po",
                                      actor: "Jordan Davis",
                                    },
                                  ),
                                "Purchase order closed.",
                                false,
                              )
                            }
                          >
                            Close PO
                          </button>
                        ) : (
                          <span className="subtle">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No purchase orders"
              description="Approve a requisition to create the first purchase order."
              action={
                <button
                  className="button button-secondary"
                  onClick={() => changeView("approvals")}
                >
                  Open approvals
                </button>
              }
            />
          )}
        </TableFrame>
      );
    if (view === "suppliers")
      return (
        <TableFrame
          title="Supplier directory"
          description="Fictional suppliers and profile details for the demo workspace"
          action={
            <button
              className="button button-primary"
              onClick={() => startSupplier()}
            >
              ＋ Add supplier
            </button>
          }
        >
          {visible(data.suppliers).length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SUPPLIER</th>
                    <th>CATEGORY</th>
                    <th>LOCATION</th>
                    <th>CONTACT</th>
                    <th>RISK</th>
                    <th>YTD SPEND</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {visible(data.suppliers).map((item) => (
                    <tr key={item._id}>
                      <td>
                        <button
                          className="supplier-cell"
                          onClick={() => setSelectedSupplierId(item._id)}
                        >
                          <span className="supplier-avatar">
                            {initials(item.name)}
                          </span>
                          <span>
                            <strong>{item.name}</strong>
                            <small>{item.supplierNumber}</small>
                          </span>
                        </button>
                      </td>
                      <td>{item.category}</td>
                      <td>{item.location}</td>
                      <td>
                        {item.contactName}
                        <small className="request-id">{item.email}</small>
                      </td>
                      <td>
                        <StatusChip value={item.risk + " risk"} />
                      </td>
                      <td className="amount-cell">{money(item.spendYtd)}</td>
                      <td>
                        <StatusChip value={item.status} />
                      </td>
                      <td>
                        <div className="inline-actions">
                          <button
                            className="button button-secondary button-compact"
                            onClick={() => startSupplier(item)}
                          >
                            Edit
                          </button>
                          {item.status !== "Inactive" && (
                            <button
                              className="icon-button"
                              aria-label="Deactivate supplier"
                              title="Deactivate supplier"
                              disabled={saving}
                              onClick={() =>
                                void archiveRecord(
                                  "suppliers",
                                  item._id,
                                  item.name,
                                )
                              }
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No suppliers found"
              description="Add a fictional supplier to build your directory."
              action={
                <button
                  className="button button-primary"
                  onClick={() => startSupplier()}
                >
                  ＋ Add supplier
                </button>
              }
            />
          )}
        </TableFrame>
      );
    if (view === "catalog")
      return (
        <TableFrame
          title="Procurement catalog"
          description="Approved demo items available for requisitions"
          action={
            <button
              className="button button-primary"
              onClick={() => startCatalog()}
            >
              ＋ Add item
            </button>
          }
        >
          {visible(data.catalog).length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ITEM</th>
                    <th>SKU</th>
                    <th>CATEGORY</th>
                    <th>SUPPLIER</th>
                    <th>UNIT PRICE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {visible(data.catalog).map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong className="request-title">{item.name}</strong>
                        <small className="request-id">{item.description}</small>
                      </td>
                      <td>{item.sku}</td>
                      <td>{item.category}</td>
                      <td>{item.supplierName}</td>
                      <td className="amount-cell">
                        {money(item.unitPrice)}{" "}
                        <small className="request-id">/ {item.unit}</small>
                      </td>
                      <td>
                        <StatusChip value={item.status} />
                      </td>
                      <td>
                        <div className="inline-actions">
                          <button
                            className="button button-secondary button-compact"
                            onClick={() => startCatalog(item)}
                          >
                            Edit
                          </button>
                          {item.status !== "Archived" && (
                            <button
                              className="icon-button"
                              aria-label="Archive item"
                              title="Archive item"
                              disabled={saving}
                              onClick={() =>
                                void archiveRecord(
                                  "catalog",
                                  item._id,
                                  item.name,
                                )
                              }
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="Catalog is empty"
              description="Add fictional products and services to requisition against."
              action={
                <button
                  className="button button-primary"
                  onClick={() => startCatalog()}
                >
                  ＋ Add item
                </button>
              }
            />
          )}
        </TableFrame>
      );
    if (view === "invoices")
      return (
        <TableFrame
          title="Invoice review queue"
          description="Review invoice metadata and match indicators. No payments are processed."
          action={
            <button
              className="button button-primary"
              onClick={() =>
                openForm("invoice", {
                  invoiceNumber: "",
                  supplierId: data.suppliers[0]?._id ?? "",
                  poNumber: "—",
                  amount: "0",
                  invoiceDate: new Date().toISOString().slice(0, 10),
                  dueDate: new Date().toISOString().slice(0, 10),
                  description: "",
                })
              }
            >
              ＋ Record invoice
            </button>
          }
        >
          {visible(data.invoices).length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>INVOICE</th>
                    <th>SUPPLIER</th>
                    <th>PO MATCH</th>
                    <th>AMOUNT</th>
                    <th>DUE DATE</th>
                    <th>ASSIGNEE</th>
                    <th>STATUS</th>
                    <th>REVIEW</th>
                  </tr>
                </thead>
                <tbody>
                  {visible(data.invoices).map((item) => (
                    <tr key={item._id}>
                      <td>
                        <button
                          className="link-button"
                          onClick={() => setSelectedInvoiceId(item._id)}
                        >
                          {item.invoiceNumber}
                        </button>
                        <small className="request-id">{item.description}</small>
                      </td>
                      <td>{item.supplierName}</td>
                      <td>
                        <StatusChip value={item.matchStatus} />
                        <small className="request-id">{item.poNumber}</small>
                      </td>
                      <td className="amount-cell">{money(item.amount)}</td>
                      <td>{dateText(item.dueDate)}</td>
                      <td>
                        <button
                          className="link-button subdued-link"
                          onClick={() => {
                            openForm(
                              "invoice-owner",
                              {
                                owner: item.assignedTo,
                              },
                              item._id,
                            );
                          }}
                        >
                          {item.assignedTo}
                        </button>
                      </td>
                      <td>
                        <StatusChip value={item.status} />
                      </td>
                      <td>
                        <div className="inline-actions">
                          {item.status === "New" && (
                            <button
                              className="button button-secondary button-compact"
                              disabled={saving}
                              onClick={() =>
                                void runInvoiceAction(
                                  item._id,
                                  "review",
                                  "Invoice moved to review.",
                                )
                              }
                            >
                              Review
                            </button>
                          )}
                          {item.status !== "On hold" &&
                            item.status !== "Paid (simulated)" && (
                              <button
                                className="button button-secondary button-compact"
                                disabled={saving}
                                onClick={() =>
                                  void runInvoiceAction(
                                    item._id,
                                    "hold",
                                    "Invoice placed on hold.",
                                  )
                                }
                              >
                                Hold
                              </button>
                            )}
                          <button
                            className="icon-button"
                            title="Re-run PO match"
                            aria-label="Re-run PO match"
                            disabled={saving}
                            onClick={() =>
                              void runInvoiceAction(
                                item._id,
                                "match",
                                "Invoice match status refreshed.",
                              )
                            }
                          >
                            ↻
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No invoices in queue"
              description="Record fictional invoice metadata to test the review workflow."
              action={
                <button
                  className="button button-primary"
                  onClick={() =>
                    openForm("invoice", {
                      invoiceNumber: "",
                      supplierId: data.suppliers[0]?._id ?? "",
                      poNumber: "—",
                      amount: "0",
                      invoiceDate: new Date().toISOString().slice(0, 10),
                      dueDate: new Date().toISOString().slice(0, 10),
                      description: "",
                    })
                  }
                >
                  ＋ Record invoice
                </button>
              }
            />
          )}
        </TableFrame>
      );
    if (view === "budgets")
      return (
        <TableFrame
          title="Budget controls"
          description="Assign owners and monitor committed spend against illustrative allocations"
          action={
            <button
              className="button button-primary"
              onClick={() => startBudget()}
            >
              ＋ Add budget
            </button>
          }
        >
          {visible(data.budgets).length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>BUDGET</th>
                    <th>DEPARTMENT</th>
                    <th>OWNER</th>
                    <th>PERIOD</th>
                    <th>ALLOCATED</th>
                    <th>COMMITTED</th>
                    <th>AVAILABLE</th>
                    <th>USE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {visible(data.budgets).map((item) => {
                    const used = item.allocated
                      ? Math.round((item.committed / item.allocated) * 100)
                      : 0;
                    return (
                      <tr key={item._id}>
                        <td>
                          <strong className="request-title">
                            {item.budgetName}
                          </strong>
                        </td>
                        <td>{item.department}</td>
                        <td>{item.owner}</td>
                        <td>{item.period}</td>
                        <td>{money(item.allocated)}</td>
                        <td className="amount-cell">{money(item.committed)}</td>
                        <td>
                          {money(Math.max(0, item.allocated - item.committed))}
                        </td>
                        <td>
                          <div className="usage-cell">
                            <div className="usage-track">
                              <span
                                style={{ width: Math.min(100, used) + "%" }}
                              />
                            </div>
                            <small>{used}%</small>
                          </div>
                        </td>
                        <td>
                          <div className="inline-actions">
                            <button
                              className="button button-secondary button-compact"
                              onClick={() => {
                                openForm(
                                  "budget-owner",
                                  { owner: item.owner },
                                  item._id,
                                );
                              }}
                            >
                              Assign
                            </button>
                            <button
                              className="button button-secondary button-compact"
                              onClick={() => startBudget(item)}
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No budgets configured"
              description="Create an illustrative allocation and assign an owner."
              action={
                <button
                  className="button button-primary"
                  onClick={() => startBudget()}
                >
                  ＋ Add budget
                </button>
              }
            />
          )}
        </TableFrame>
      );
    if (view === "analytics")
      return (
        <div className="analytics-grid">
          <TableFrame
            title="Budget utilization"
            description="Committed amounts compared with allocated budgets · FY 2026"
          >
            {categoryRows.length ? (
              <div className="analytics-bars">
                {data.budgets.map((item, index) => {
                  const used = item.allocated
                    ? Math.min(100, (item.committed / item.allocated) * 100)
                    : 0;
                  return (
                    <div className="analytics-bar-row" key={item._id}>
                      <div className="analytics-bar-heading">
                        <span>
                          <i
                            style={{
                              background:
                                chartColors[index % chartColors.length],
                            }}
                          />
                          {item.department}
                        </span>
                        <strong>
                          {money(item.committed)}{" "}
                          <small>of {money(item.allocated)}</small>
                        </strong>
                      </div>
                      <div className="analytics-track">
                        <span
                          style={{
                            width: used + "%",
                            background: chartColors[index % chartColors.length],
                          }}
                        />
                      </div>
                      <small className="analytics-caption">
                        {Math.round(used)}% committed · owner {item.owner}
                      </small>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No spend data yet"
                description="Budget utilization will appear when budgets are added."
              />
            )}
          </TableFrame>
          <TableFrame
            title="Spend snapshot"
            description="Illustrative roll-up from local demo records"
          >
            <div className="snapshot-list">
              <div>
                <span>Committed budgets</span>
                <strong>{money(allCommitted)}</strong>
              </div>
              <div>
                <span>Available budget</span>
                <strong>{money(data.summary.budgetAvailable)}</strong>
              </div>
              <div>
                <span>Purchase orders</span>
                <strong>{data.purchaseOrders.length}</strong>
              </div>
              <div>
                <span>Invoice review items</span>
                <strong>{data.summary.openInvoices}</strong>
              </div>
              <div>
                <span>Active suppliers</span>
                <strong>
                  {
                    data.suppliers.filter((item) => item.status === "Active")
                      .length
                  }
                </strong>
              </div>
            </div>
            <p className="demo-footnote">
              All figures are fictional and do not represent actual financial
              advice or commitments.
            </p>
          </TableFrame>
        </div>
      );
    if (view === "sourcing")
      return (
        <div className="event-grid">
          {sourcingEvents.map((event) => (
            <article className="panel event-card" key={event.id}>
              <div className="event-card-top">
                <span className="event-icon">↗</span>
                <StatusChip value={event.status} />
              </div>
              <small className="event-type">{event.type}</small>
              <h2>{event.title}</h2>
              <p>{event.description}</p>
              <div className="event-meta">
                <span>◷ Due {event.due}</span>
                <span>◉ {event.suppliers} fictional suppliers</span>
              </div>
              <div className="event-card-footer">
                <span>
                  Owner <b>{event.owner}</b>
                </span>
                <button
                  className="button button-secondary button-compact"
                  onClick={() => setSelectedEventId(event.id)}
                >
                  Open event
                </button>
              </div>
            </article>
          ))}
        </div>
      );
    return (
      <TableFrame
        title="Audit trail"
        description="Recent local workspace actions across procurement records"
        action={
          <button className="button button-secondary" onClick={exportView}>
            ⇩ Export
          </button>
        }
      >
        {visible(data.audit).length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>WHEN</th>
                  <th>RECORD</th>
                  <th>ACTION</th>
                  <th>ACTOR</th>
                  <th>DETAILS</th>
                </tr>
              </thead>
              <tbody>
                {visible(data.audit).map((item) => (
                  <tr key={item._id}>
                    <td>{dateText(item.occurredAt)}</td>
                    <td>
                      <span className="entity-tag">{item.entityType}</span>
                      <small className="request-id">{item.entityId}</small>
                    </td>
                    <td>
                      <strong className="request-title">{item.action}</strong>
                    </td>
                    <td>{item.actor}</td>
                    <td>{item.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No activity yet"
            description="Request submissions and workflow actions will be recorded here."
          />
        )}
      </TableFrame>
    );
  };
  const modalTitle =
    modal === "request"
      ? "New requisition"
      : modal === "supplier"
        ? editId
          ? "Edit supplier"
          : "Add supplier"
        : modal === "catalog"
          ? editId
            ? "Edit catalog item"
            : "Add catalog item"
          : modal === "invoice"
            ? "Record invoice metadata"
            : modal === "budget"
              ? editId
                ? "Edit budget"
                : "Create budget"
              : modal === "reject"
                ? "Return request for changes"
                : modal === "budget-owner"
                  ? "Assign budget owner"
                  : modal === "invoice-owner"
                    ? "Assign invoice reviewer"
                    : "";
  const closePanels = () => {
    setSelectedRequestId("");
    setSelectedSupplierId("");
    setSelectedInvoiceId("");
    setSelectedEventId("");
  };
  const selectedDetailOpen = !!(
    selectedRequest ||
    selectedSupplier ||
    selectedInvoice ||
    selectedEvent
  );
  const openRequestDefaults = startNewRequest;
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M18.5 7.7a8.3 8.3 0 1 0 0 8.6"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path d="m15.4 6.2 4.1 1.5-1.8 3.8" fill="white" />
            </svg>
          </div>
          <span>coupa</span>
          <em>reference</em>
        </div>
        <div className="topbar-divider" />
        <button
          className="workspace-switch"
          onClick={() =>
            setNotice("Acme Studio is the active fictional workspace.")
          }
        >
          <span className="workspace-dot" /> Acme Studio{" "}
          <span className="chevron">⌄</span>
        </button>
        <div className="topbar-spacer" />
        <label className="top-search">
          <span>⌕</span>
          <input
            aria-label="Search workspace"
            placeholder="Search workspace"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>
        <button
          className="top-icon"
          aria-label="Refresh workspace"
          title="Refresh data"
          onClick={() => void reload()}
          disabled={refreshing}
        >
          ↻
        </button>
        <button
          className="top-icon"
          aria-label="Help and demo limits"
          title="Local fictional demo"
          onClick={() =>
            setNotice(
              "Local-only reference. No payments, external supplier integrations, or real procurement.",
            )
          }
        >
          ?
        </button>
        <button
          className="notification-button"
          aria-label="Open approvals"
          onClick={() => changeView("approvals")}
        >
          ♧<b>{pendingApprovals.length}</b>
        </button>
        <div className="user-menu">
          <div className="avatar avatar-red">JD</div>
          <span>
            <strong>Jordan Davis</strong>
            <small>Finance admin</small>
          </span>
          <span className="chevron">⌄</span>
        </div>
      </header>
      <div className="workspace-layout">
        <aside className="sidebar">
          <div className="sidebar-org">
            <span className="org-icon">A</span>
            <span>
              <strong>Acme Studio</strong>
              <small>Procurement workspace</small>
            </span>
            <span className="chevron">⌄</span>
          </div>
          <div className="nav-scroll">
            {navigation.map((group) => (
              <section className="nav-group" key={group.title}>
                <div className="nav-group-title">{group.title}</div>
                {group.items.map((item) => (
                  <button
                    key={item.key}
                    className={
                      "nav-item " + (view === item.key ? "active" : "")
                    }
                    onClick={() => changeView(item.key)}
                  >
                    <span className="nav-mark">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.key === "approvals" &&
                      pendingApprovals.length > 0 && (
                        <b className="nav-count">{pendingApprovals.length}</b>
                      )}
                  </button>
                ))}
              </section>
            ))}
          </div>
          <div className="sidebar-bottom">
            <button
              className="nav-item"
              onClick={() =>
                setNotice(
                  "Settings are intentionally outside this fictional reference workspace.",
                )
              }
            >
              <span className="nav-mark">⚙</span>
              <span>Settings</span>
            </button>
            <div className="demo-note">
              <span className="demo-dot" />
              <div>
                <strong>Demo workspace</strong>
                <small>Illustrative data only</small>
              </div>
            </div>
          </div>
        </aside>
        <main className="main-content">
          <div className="breadcrumb">
            <span>Workspace</span>
            <b>/</b>
            <strong>{viewTitles[view]}</strong>
            <span className="breadcrumb-date">Saturday, December 5, 2026</span>
          </div>
          <div className="page-heading">
            <div>
              <div className="eyebrow">SATURDAY · DECEMBER 5, 2026</div>
              <h1>
                {view === "overview" ? "Good morning, Jordan" : ""}
                {view === "overview" && <span> ✦</span>}
                {view !== "overview" && viewTitles[view]}
              </h1>
              <p>
                {view === "overview"
                  ? "Here’s what’s happening across your spend workspace."
                  : view === "approvals"
                    ? "A focused queue for decisions on fictional purchase requests."
                    : view === "invoices"
                      ? "Review metadata and matching signals without moving money."
                      : "Manage your organization’s fictional procurement activity."}
              </p>
            </div>
            <div className="heading-actions">
              {view !== "overview" && (
                <button
                  className="button button-secondary"
                  onClick={exportView}
                >
                  ⇩ <span>Export</span>
                </button>
              )}
              {(view === "overview" || view === "requisitions") && (
                <button
                  className="button button-primary"
                  onClick={openRequestDefaults}
                >
                  ＋ <span>New request</span>
                </button>
              )}
            </div>
          </div>
          {showDemoBanner && (
            <div className="demo-banner">
              <span className="banner-icon">ⓘ</span>
              <div>
                <strong>Demo environment</strong>
                <span>
                  {" "}
                  Names, suppliers, sourcing events, and monetary amounts are
                  fictional. No real procurement, payments, or external
                  integrations.
                </span>
              </div>
              <button
                aria-label="Dismiss demo notice"
                onClick={() => setShowDemoBanner(false)}
              >
                ×
              </button>
            </div>
          )}
          {activeStatusOptions.length > 0 && (
            <div className="view-toolbar">
              <label className="search-box">
                <span>⌕</span>
                <input
                  aria-label="Filter records"
                  placeholder="Filter this view…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              <label className="status-filter">
                <span>Status</span>
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="">All statuses</option>
                  {activeStatusOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <button
                className="button button-secondary button-compact"
                onClick={exportView}
              >
                ⇩ Export
              </button>
            </div>
          )}
          {loadError && (
            <div className="error-banner" role="alert">
              <span>!</span>
              <div>
                <strong>Workspace data unavailable</strong>
                <small>
                  {loadError} Confirm local MongoDB is running, then retry.
                </small>
              </div>
              <button
                className="button button-secondary button-compact"
                onClick={() => void reload()}
              >
                Retry
              </button>
            </div>
          )}
          {loading && !workspace ? (
            <div className="loading-panel">
              <span className="spinner" />
              Loading your spend workspace…
            </div>
          ) : (
            content()
          )}
          <footer className="page-footer">
            <span>
              Acme Studio · Spend workspace{refreshing ? " · Refreshing…" : ""}
            </span>
            <span>Illustrative data only · No real purchases or payments</span>
          </footer>
        </main>
      </div>
      {notice && (
        <div className="toast" role="status">
          ✓ {notice}
          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}
        >
          <section
            className="workspace-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-heading">
              <div>
                <h2 id="modal-title">{modalTitle}</h2>
                <p>
                  {modal === "request"
                    ? "Add fictional line items and choose whether to save or submit."
                    : modal === "invoice"
                      ? "Only invoice metadata is recorded. No payment will be initiated."
                      : modal === "reject"
                        ? "A clear reason helps the requester make changes."
                        : "Changes are saved to the local MongoDB demo."}
                </p>
              </div>
              <button
                className="icon-button"
                aria-label="Close dialog"
                onClick={() => setModal(null)}
              >
                ×
              </button>
            </div>
            <form className="modal-form" onSubmit={submitForm}>
              {modal === "request" && (
                <>
                  <div className="form-grid">
                    <label className="form-field span-two">
                      <span>
                        Request title <b>*</b>
                      </span>
                      <input
                        autoFocus
                        required
                        maxLength={160}
                        value={form.title ?? ""}
                        onChange={(event) =>
                          setField("title", event.target.value)
                        }
                        placeholder="e.g. Team software renewal"
                      />
                    </label>
                    <label className="form-field">
                      <span>
                        Requester <b>*</b>
                      </span>
                      <input
                        required
                        value={form.requester ?? ""}
                        onChange={(event) =>
                          setField("requester", event.target.value)
                        }
                      />
                    </label>
                    <label className="form-field">
                      <span>
                        Department <b>*</b>
                      </span>
                      <select
                        required
                        value={form.department ?? ""}
                        onChange={(event) =>
                          setField("department", event.target.value)
                        }
                      >
                        {[
                          "Engineering",
                          "Marketing",
                          "Design",
                          "People",
                          "Operations",
                          "Finance",
                          "IT",
                        ].map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </label>
                    <label className="form-field">
                      <span>
                        Cost center <b>*</b>
                      </span>
                      <input
                        required
                        value={form.costCenter ?? ""}
                        onChange={(event) =>
                          setField("costCenter", event.target.value)
                        }
                        placeholder="ENG-120"
                      />
                    </label>
                    <label className="form-field">
                      <span>
                        Supplier <b>*</b>
                      </span>
                      <select
                        required
                        value={form.supplierId ?? ""}
                        onChange={(event) => {
                          const next = event.target.value;
                          const product = data.catalog.find(
                            (item) =>
                              item.supplierId === next &&
                              item.status === "Available",
                          );
                          setForm((current) => ({
                            ...current,
                            supplierId: next,
                            itemId: product?._id ?? "",
                          }));
                        }}
                      >
                        {data.suppliers
                          .filter((item) => item.status === "Active")
                          .map((item) => (
                            <option value={item._id} key={item._id}>
                              {item.name}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="form-field">
                      <span>
                        Catalog item <b>*</b>
                      </span>
                      <select
                        required
                        value={form.itemId ?? ""}
                        onChange={(event) =>
                          setField("itemId", event.target.value)
                        }
                      >
                        {data.catalog
                          .filter(
                            (item) =>
                              item.supplierId === form.supplierId &&
                              item.status === "Available",
                          )
                          .map((item) => (
                            <option value={item._id} key={item._id}>
                              {item.name} · {money(item.unitPrice)}/{item.unit}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="form-field">
                      <span>
                        Quantity <b>*</b>
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="10000"
                        step="1"
                        required
                        value={form.quantity ?? "1"}
                        onChange={(event) =>
                          setField("quantity", event.target.value)
                        }
                      />
                    </label>
                    <label className="form-field">
                      <span>
                        Budget <b>*</b>
                      </span>
                      <select
                        required
                        value={form.budgetId ?? ""}
                        onChange={(event) =>
                          setField("budgetId", event.target.value)
                        }
                      >
                        {data.budgets.map((item) => (
                          <option value={item._id} key={item._id}>
                            {item.budgetName} ·{" "}
                            {money(
                              Math.max(0, item.allocated - item.committed),
                            )}{" "}
                            available
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="form-field span-two">
                      <span>Business purpose</span>
                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={form.description ?? ""}
                        onChange={(event) =>
                          setField("description", event.target.value)
                        }
                        placeholder="Describe the intended use"
                      />
                    </label>
                  </div>
                  <div className="line-total">
                    <span>Illustrative request total</span>
                    <strong>{money(requestLineAmount)}</strong>
                  </div>
                </>
              )}
              {modal === "supplier" && (
                <div className="form-grid">
                  <label className="form-field">
                    <span>
                      Supplier number <b>*</b>
                    </span>
                    <input
                      required
                      value={form.supplierNumber ?? ""}
                      onChange={(event) =>
                        setField("supplierNumber", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Supplier name <b>*</b>
                    </span>
                    <input
                      required
                      value={form.name ?? ""}
                      onChange={(event) => setField("name", event.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Category <b>*</b>
                    </span>
                    <input
                      required
                      value={form.category ?? ""}
                      onChange={(event) =>
                        setField("category", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>Status</span>
                    <select
                      value={form.status ?? "Active"}
                      onChange={(event) =>
                        setField("status", event.target.value)
                      }
                    >
                      {["Active", "Pending review", "Inactive"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>
                      Contact name <b>*</b>
                    </span>
                    <input
                      required
                      value={form.contactName ?? ""}
                      onChange={(event) =>
                        setField("contactName", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Contact email <b>*</b>
                    </span>
                    <input
                      type="email"
                      required
                      value={form.email ?? ""}
                      onChange={(event) =>
                        setField("email", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Location <b>*</b>
                    </span>
                    <input
                      required
                      value={form.location ?? ""}
                      onChange={(event) =>
                        setField("location", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>Payment terms</span>
                    <select
                      value={form.paymentTerms ?? "Net 30"}
                      onChange={(event) =>
                        setField("paymentTerms", event.target.value)
                      }
                    >
                      {["Net 15", "Net 30", "Net 45", "Net 60"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>Risk rating</span>
                    <select
                      value={form.risk ?? "Low"}
                      onChange={(event) => setField("risk", event.target.value)}
                    >
                      {["Low", "Medium", "High"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>Illustrative YTD spend</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.spendYtd ?? "0"}
                      onChange={(event) =>
                        setField("spendYtd", event.target.value)
                      }
                    />
                  </label>
                </div>
              )}
              {modal === "catalog" && (
                <div className="form-grid">
                  <label className="form-field">
                    <span>
                      SKU <b>*</b>
                    </span>
                    <input
                      required
                      value={form.sku ?? ""}
                      onChange={(event) => setField("sku", event.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Item name <b>*</b>
                    </span>
                    <input
                      required
                      value={form.name ?? ""}
                      onChange={(event) => setField("name", event.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Category <b>*</b>
                    </span>
                    <input
                      required
                      value={form.category ?? ""}
                      onChange={(event) =>
                        setField("category", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Supplier <b>*</b>
                    </span>
                    <select
                      required
                      value={form.supplierId ?? ""}
                      onChange={(event) =>
                        setField("supplierId", event.target.value)
                      }
                    >
                      {data.suppliers
                        .filter((item) => item.status === "Active")
                        .map((item) => (
                          <option value={item._id} key={item._id}>
                            {item.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>
                      Unit price (illustrative) <b>*</b>
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.unitPrice ?? "0"}
                      onChange={(event) =>
                        setField("unitPrice", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>Unit</span>
                    <input
                      required
                      value={form.unit ?? "each"}
                      onChange={(event) => setField("unit", event.target.value)}
                    />
                  </label>
                  <label className="form-field">
                    <span>Status</span>
                    <select
                      value={form.status ?? "Available"}
                      onChange={(event) =>
                        setField("status", event.target.value)
                      }
                    >
                      {["Available", "Out of stock", "Archived"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field span-two">
                    <span>Description</span>
                    <textarea
                      rows={3}
                      value={form.description ?? ""}
                      onChange={(event) =>
                        setField("description", event.target.value)
                      }
                    />
                  </label>
                </div>
              )}
              {modal === "invoice" && (
                <div className="form-grid">
                  <label className="form-field">
                    <span>
                      Invoice number <b>*</b>
                    </span>
                    <input
                      required
                      value={form.invoiceNumber ?? ""}
                      onChange={(event) =>
                        setField("invoiceNumber", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Supplier <b>*</b>
                    </span>
                    <select
                      required
                      value={form.supplierId ?? ""}
                      onChange={(event) =>
                        setField("supplierId", event.target.value)
                      }
                    >
                      {data.suppliers.map((item) => (
                        <option value={item._id} key={item._id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>PO number</span>
                    <select
                      value={form.poNumber ?? "—"}
                      onChange={(event) =>
                        setField("poNumber", event.target.value)
                      }
                    >
                      <option>—</option>
                      {data.purchaseOrders.map((item) => (
                        <option key={item._id}>{item.poNumber}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>
                      Amount (illustrative) <b>*</b>
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.amount ?? "0"}
                      onChange={(event) =>
                        setField("amount", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Invoice date <b>*</b>
                    </span>
                    <input
                      type="date"
                      required
                      value={form.invoiceDate ?? ""}
                      onChange={(event) =>
                        setField("invoiceDate", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Due date <b>*</b>
                    </span>
                    <input
                      type="date"
                      required
                      value={form.dueDate ?? ""}
                      onChange={(event) =>
                        setField("dueDate", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field span-two">
                    <span>Description</span>
                    <textarea
                      rows={3}
                      value={form.description ?? ""}
                      onChange={(event) =>
                        setField("description", event.target.value)
                      }
                    />
                  </label>
                </div>
              )}
              {modal === "budget" && (
                <div className="form-grid">
                  <label className="form-field span-two">
                    <span>
                      Budget name <b>*</b>
                    </span>
                    <input
                      required
                      value={form.budgetName ?? ""}
                      onChange={(event) =>
                        setField("budgetName", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Department <b>*</b>
                    </span>
                    <input
                      required
                      value={form.department ?? ""}
                      onChange={(event) =>
                        setField("department", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Budget owner <b>*</b>
                    </span>
                    <select
                      required
                      value={form.owner ?? ""}
                      onChange={(event) =>
                        setField("owner", event.target.value)
                      }
                    >
                      {owners.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="form-field">
                    <span>
                      Period <b>*</b>
                    </span>
                    <input
                      required
                      value={form.period ?? "FY 2026"}
                      onChange={(event) =>
                        setField("period", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>
                      Allocated amount <b>*</b>
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.allocated ?? "0"}
                      onChange={(event) =>
                        setField("allocated", event.target.value)
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>Committed amount</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.committed ?? "0"}
                      onChange={(event) =>
                        setField("committed", event.target.value)
                      }
                    />
                  </label>
                </div>
              )}
              {modal === "reject" && (
                <label className="form-field">
                  <span>
                    Reason for return <b>*</b>
                  </span>
                  <textarea
                    autoFocus
                    required
                    rows={4}
                    maxLength={1000}
                    value={form.comment ?? ""}
                    onChange={(event) =>
                      setField("comment", event.target.value)
                    }
                    placeholder="Add context for the requester"
                  />
                </label>
              )}
              {(modal === "budget-owner" || modal === "invoice-owner") && (
                <label className="form-field">
                  <span>
                    {modal === "budget-owner"
                      ? "Budget owner"
                      : "Invoice reviewer"}{" "}
                    <b>*</b>
                  </span>
                  <select
                    autoFocus
                    required
                    value={form.owner ?? ""}
                    onChange={(event) => setField("owner", event.target.value)}
                  >
                    {owners.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              )}
              {formError && (
                <div className="form-error" role="alert">
                  {formError}
                </div>
              )}
              <div className="modal-footer">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setModal(null)}
                  disabled={saving}
                >
                  Cancel
                </button>
                {modal === "request" ? (
                  <>
                    <button
                      type="submit"
                      value="save"
                      className="button button-secondary"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <span className="button-spinner" /> Saving…
                        </>
                      ) : (
                        "Save draft"
                      )}
                    </button>
                    <button
                      type="submit"
                      value="submit"
                      className="button button-primary"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <span className="button-spinner" /> Saving…
                        </>
                      ) : (
                        "Submit for approval"
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    type="submit"
                    className="button button-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="button-spinner" /> Saving…
                      </>
                    ) : (
                      "Save changes"
                    )}
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      )}
      {selectedDetailOpen && (
        <div
          className="drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePanels();
          }}
        >
          <aside className="detail-drawer" role="dialog" aria-modal="true">
            <div className="drawer-header">
              <div>
                <small>WORKSPACE RECORD</small>
                <h2>
                  {selectedRequest?.title ??
                    selectedSupplier?.name ??
                    selectedInvoice?.invoiceNumber ??
                    selectedEvent?.title}
                </h2>
                <p>
                  {selectedRequest?.requestNumber ??
                    selectedSupplier?.supplierNumber ??
                    selectedInvoice?.supplierName ??
                    selectedEvent?.type}
                </p>
              </div>
              <button
                className="icon-button"
                aria-label="Close details"
                onClick={closePanels}
              >
                ×
              </button>
            </div>
            {selectedRequest && (
              <>
                <div className="drawer-status">
                  <StatusChip value={selectedRequest.status} />
                  <strong>{money(selectedRequest.amount)}</strong>
                </div>
                <div className="drawer-section">
                  <h3>Request details</h3>
                  <div className="detail-grid">
                    <span>Requester</span>
                    <b>{selectedRequest.requester}</b>
                    <span>Department</span>
                    <b>{selectedRequest.department}</b>
                    <span>Supplier</span>
                    <b>{selectedRequest.supplierName}</b>
                    <span>Cost center</span>
                    <b>{selectedRequest.costCenter}</b>
                    <span>Budget</span>
                    <b>
                      {data.budgets.find(
                        (item) => item._id === selectedRequest.budgetId,
                      )?.budgetName ?? "—"}
                    </b>
                    <span>Submitted</span>
                    <b>{dateText(selectedRequest.submittedAt)}</b>
                  </div>
                  {selectedRequest.description && (
                    <p className="drawer-description">
                      {selectedRequest.description}
                    </p>
                  )}
                  {selectedRequest.rejectionReason && (
                    <div className="callout-warning">
                      <strong>Returned for changes</strong>
                      <span>{selectedRequest.rejectionReason}</span>
                    </div>
                  )}
                </div>
                <div className="drawer-section">
                  <h3>Line items</h3>
                  {selectedRequest.items.map((item, index) => (
                    <div
                      className="drawer-line"
                      key={item.catalogItemId + index}
                    >
                      <span>
                        <b>{item.itemName}</b>
                        <small>
                          {item.quantity} × {money(item.unitPrice)}
                        </small>
                      </span>
                      <strong>{money(item.quantity * item.unitPrice)}</strong>
                    </div>
                  ))}
                </div>
                <div className="drawer-section">
                  <h3>Audit activity</h3>
                  {data.audit
                    .filter((item) => item.entityId === selectedRequest._id)
                    .slice(0, 5)
                    .map((item) => (
                      <div className="audit-mini" key={item._id}>
                        <span className="audit-dot" />
                        <div>
                          <b>{item.action}</b>
                          <small>
                            {item.actor} · {dateText(item.occurredAt)}
                          </small>
                          {item.details && <small>{item.details}</small>}
                        </div>
                      </div>
                    ))}
                </div>
                <div className="drawer-actions">
                  {actionButtons(selectedRequest)}
                </div>
              </>
            )}
            {selectedSupplier && (
              <>
                <div className="supplier-profile-head">
                  <span className="supplier-profile-avatar">
                    {initials(selectedSupplier.name)}
                  </span>
                  <div>
                    <StatusChip value={selectedSupplier.status} />
                    <div className="supplier-rating">
                      ★ {selectedSupplier.rating.toFixed(1)}{" "}
                      <small>illustrative score</small>
                    </div>
                  </div>
                </div>
                <div className="drawer-section">
                  <h3>Supplier profile</h3>
                  <div className="detail-grid">
                    <span>Category</span>
                    <b>{selectedSupplier.category}</b>
                    <span>Supplier ID</span>
                    <b>{selectedSupplier.supplierNumber}</b>
                    <span>Contact</span>
                    <b>{selectedSupplier.contactName}</b>
                    <span>Email</span>
                    <b>{selectedSupplier.email}</b>
                    <span>Location</span>
                    <b>{selectedSupplier.location}</b>
                    <span>Payment terms</span>
                    <b>{selectedSupplier.paymentTerms}</b>
                    <span>Risk</span>
                    <b>
                      <StatusChip value={selectedSupplier.risk + " risk"} />
                    </b>
                    <span>YTD spend</span>
                    <b>{money(selectedSupplier.spendYtd)}</b>
                  </div>
                  {selectedSupplier.notes && (
                    <p className="drawer-description">
                      {selectedSupplier.notes}
                    </p>
                  )}
                </div>
                <div className="drawer-actions">
                  <button
                    className="button button-secondary"
                    onClick={() => startSupplier(selectedSupplier)}
                  >
                    Edit supplier
                  </button>
                  {selectedSupplier.status !== "Inactive" && (
                    <button
                      className="button button-secondary"
                      disabled={saving}
                      onClick={() =>
                        void archiveRecord(
                          "suppliers",
                          selectedSupplier._id,
                          selectedSupplier.name,
                        )
                      }
                    >
                      Deactivate supplier
                    </button>
                  )}
                </div>
              </>
            )}
            {selectedInvoice && (
              <>
                <div className="drawer-status">
                  <StatusChip value={selectedInvoice.status} />
                  <strong>{money(selectedInvoice.amount)}</strong>
                </div>
                <div className="drawer-section">
                  <h3>Invoice metadata</h3>
                  <div className="detail-grid">
                    <span>Invoice number</span>
                    <b>{selectedInvoice.invoiceNumber}</b>
                    <span>Supplier</span>
                    <b>{selectedInvoice.supplierName}</b>
                    <span>PO reference</span>
                    <b>{selectedInvoice.poNumber}</b>
                    <span>Match status</span>
                    <b>
                      <StatusChip value={selectedInvoice.matchStatus} />
                    </b>
                    <span>Invoice date</span>
                    <b>{dateText(selectedInvoice.invoiceDate)}</b>
                    <span>Due date</span>
                    <b>{dateText(selectedInvoice.dueDate)}</b>
                    <span>Assigned to</span>
                    <b>{selectedInvoice.assignedTo}</b>
                  </div>
                  <p className="drawer-description">
                    {selectedInvoice.description ||
                      "No additional invoice notes."}
                  </p>
                  <div className="callout-info">
                    <strong>Metadata review only</strong>
                    <span>
                      This demo does not connect to payment rails or initiate
                      payments.
                    </span>
                  </div>
                </div>
                <div className="drawer-actions">
                  <button
                    className="button button-secondary"
                    onClick={() => {
                      openForm(
                        "invoice-owner",
                        {
                          owner: selectedInvoice.assignedTo,
                        },
                        selectedInvoice._id,
                      );
                    }}
                  >
                    Assign reviewer
                  </button>
                  <button
                    className="button button-secondary"
                    onClick={() =>
                      void runInvoiceAction(
                        selectedInvoice._id,
                        "match",
                        "Invoice match status refreshed.",
                      )
                    }
                  >
                    Re-run match
                  </button>
                  <button
                    className="button button-primary"
                    onClick={() =>
                      selectedInvoice.status === "New"
                        ? void runInvoiceAction(
                            selectedInvoice._id,
                            "review",
                            "Invoice moved to review.",
                          )
                        : void runInvoiceAction(
                            selectedInvoice._id,
                            "update-status",
                            "Invoice marked approved.",
                            { status: "Approved" },
                          )
                    }
                  >
                    {selectedInvoice.status === "New"
                      ? "Start review"
                      : "Mark approved"}
                  </button>
                </div>
              </>
            )}
            {selectedEvent && (
              <>
                <div className="drawer-status">
                  <StatusChip value={selectedEvent.status} />
                  <strong>{selectedEvent.suppliers} invitees</strong>
                </div>
                <div className="drawer-section">
                  <h3>Event overview</h3>
                  <div className="detail-grid">
                    <span>Event type</span>
                    <b>{selectedEvent.type}</b>
                    <span>Owner</span>
                    <b>{selectedEvent.owner}</b>
                    <span>Response due</span>
                    <b>{selectedEvent.due}</b>
                    <span>Fictional invitees</span>
                    <b>{selectedEvent.suppliers}</b>
                  </div>
                  <p className="drawer-description">
                    {selectedEvent.description}
                  </p>
                  <div className="callout-info">
                    <strong>Local-only sourcing simulation</strong>
                    <span>
                      No supplier notifications or external sourcing activity
                      are sent.
                    </span>
                  </div>
                </div>
                <div className="drawer-actions">
                  <button
                    className="button button-primary"
                    onClick={() => {
                      setSavedEvents((current) =>
                        current.includes(selectedEvent.id)
                          ? current.filter((id) => id !== selectedEvent.id)
                          : [...current, selectedEvent.id],
                      );
                      setNotice(
                        savedEvents.includes(selectedEvent.id)
                          ? "Event removed from your saved list."
                          : "Event saved to this browser session.",
                      );
                    }}
                  >
                    {savedEvents.includes(selectedEvent.id)
                      ? "Saved · Remove"
                      : "Save event"}
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
