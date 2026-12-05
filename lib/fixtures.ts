import type { SupplierRecord } from "@/models/supplier";
import type { CatalogItemRecord } from "@/models/catalog-item";
import type { RequisitionRecord } from "@/models/requisition";
import type { PurchaseOrderRecord } from "@/models/purchase-order";
import type { InvoiceRecord } from "@/models/invoice";
import type { BudgetRecord } from "@/models/budget";
import type { ApprovalRecord } from "@/models/approval";
import type { AuditEventRecord } from "@/models/audit-event";
export const suppliers: SupplierRecord[] = [
 { _id:"sup-northstar", supplierNumber:"SUP-1042", name:"Northstar Cloud Systems", category:"Cloud & Infrastructure", status:"Active", email:"hello@northstar-demo.example", location:"Austin, TX", contactName:"Riley Morgan", paymentTerms:"Net 30", risk:"Low", rating:4.8, spendYtd:84200 },
 { _id:"sup-pixel", supplierNumber:"SUP-1038", name:"Pixel & Type Studio", category:"Design & Creative", status:"Active", email:"team@pixeltype-demo.example", location:"Portland, OR", contactName:"Casey Rivera", paymentTerms:"Net 45", risk:"Low", rating:4.6, spendYtd:45600 },
 { _id:"sup-orbit", supplierNumber:"SUP-1031", name:"Orbit Office Supply", category:"Office & Facilities", status:"Active", email:"orders@orbit-demo.example", location:"Chicago, IL", contactName:"Jamie Park", paymentTerms:"Net 30", risk:"Medium", rating:4.2, spendYtd:28400 },
 { _id:"sup-summit", supplierNumber:"SUP-1019", name:"Summit People Services", category:"Professional Services", status:"Pending review", email:"info@summit-demo.example", location:"Denver, CO", contactName:"Taylor Quinn", paymentTerms:"Net 30", risk:"Medium", rating:4.0, spendYtd:18000 },
 { _id:"sup-greenline", supplierNumber:"SUP-1008", name:"Greenline Workplace Co.", category:"Office & Facilities", status:"Active", email:"sales@greenline-demo.example", location:"Boston, MA", contactName:"Morgan Lee", paymentTerms:"Net 60", risk:"Low", rating:4.5, spendYtd:12900 },
 { _id:"sup-pioneer", supplierNumber:"SUP-1001", name:"Pioneer Learning Lab", category:"Learning & Development", status:"Inactive", email:"support@pioneer-demo.example", location:"Seattle, WA", contactName:"Alex Kim", paymentTerms:"Net 30", risk:"High", rating:3.7, spendYtd:7200 }
];
export const catalogItems: CatalogItemRecord[] = [
 { _id:"cat-cloud", sku:"CLD-0091", name:"Cloud infrastructure credits", category:"Cloud & Infrastructure", supplierId:"sup-northstar", supplierName:"Northstar Cloud Systems", unitPrice:1200, unit:"credit pack", status:"Available", description:"Prepaid credits for fictional cloud sandbox environments." },
 { _id:"cat-design", sku:"DSN-0024", name:"Design suite annual license", category:"Design & Creative", supplierId:"sup-pixel", supplierName:"Pixel & Type Studio", unitPrice:840, unit:"license", status:"Available", description:"Illustrative annual design software subscription." },
 { _id:"cat-fonts", sku:"DSN-0038", name:"Brand font bundle", category:"Design & Creative", supplierId:"sup-pixel", supplierName:"Pixel & Type Studio", unitPrice:395, unit:"bundle", status:"Available", description:"Fictional font and brand asset collection." },
 { _id:"cat-chair", sku:"OFF-0142", name:"Ergonomic desk chair", category:"Office & Facilities", supplierId:"sup-greenline", supplierName:"Greenline Workplace Co.", unitPrice:565, unit:"each", status:"Available", description:"Office chair for demo procurement." },
 { _id:"cat-monitor", sku:"OFF-0160", name:"27-inch monitor", category:"Office & Facilities", supplierId:"sup-orbit", supplierName:"Orbit Office Supply", unitPrice:430, unit:"each", status:"Available", description:"Standard productivity monitor." },
 { _id:"cat-kit", sku:"OFF-0184", name:"Desk setup kit", category:"Office & Facilities", supplierId:"sup-greenline", supplierName:"Greenline Workplace Co.", unitPrice:280, unit:"kit", status:"Available", description:"Keyboard, mouse, and desk accessories." },
 { _id:"cat-workshop", sku:"LRN-0073", name:"Leadership workshop", category:"Learning & Development", supplierId:"sup-summit", supplierName:"Summit People Services", unitPrice:2400, unit:"session", status:"Available", description:"Fictional facilitator-led team workshop." },
 { _id:"cat-support", sku:"OPS-0108", name:"Annual support contract", category:"Professional Services", supplierId:"sup-northstar", supplierName:"Northstar Cloud Systems", unitPrice:12600, unit:"contract", status:"Available", description:"Illustrative technical support agreement." }
];
const lines = (id:string,name:string,price:number,quantity:number) => [{catalogItemId:id,itemName:name,quantity,unitPrice:price}];
export const requisitions: RequisitionRecord[] = [
 { _id:"req-0481",requestNumber:"REQ-2026-0481",title:"Design software renewal",description:"Annual licenses for the creative team.",requester:"Maya Chen",department:"Marketing",costCenter:"MKT-210",supplierId:"sup-pixel",supplierName:"Pixel & Type Studio",items:lines("cat-design","Design suite annual license",840,10),amount:8400,status:"Pending approval",budgetId:"bud-marketing",submittedAt:"2026-12-05T10:15:00.000Z" },
 { _id:"req-0480",requestNumber:"REQ-2026-0480",title:"Cloud infrastructure credits",description:"Q4 test and staging environment credits.",requester:"Noah Williams",department:"Engineering",costCenter:"ENG-120",supplierId:"sup-northstar",supplierName:"Northstar Cloud Systems",items:lines("cat-cloud","Cloud infrastructure credits",1200,20),amount:24000,status:"Approved",budgetId:"bud-engineering",submittedAt:"2026-12-04T15:40:00.000Z",approvedAt:"2026-12-05T09:05:00.000Z" },
 { _id:"req-0479",requestNumber:"REQ-2026-0479",title:"Team offsite catering",description:"Catering for a team planning session.",requester:"Sofia Patel",department:"People",costCenter:"PPL-310",supplierId:"sup-summit",supplierName:"Summit People Services",items:lines("cat-workshop","Leadership workshop",2400,1),amount:3250,status:"Rejected",budgetId:"bud-people",submittedAt:"2026-12-04T08:30:00.000Z",rejectionReason:"Please attach the updated event estimate." },
 { _id:"req-0478",requestNumber:"REQ-2026-0478",title:"Ergonomic equipment",description:"Ergonomic equipment for new team members.",requester:"Oliver Brooks",department:"Operations",costCenter:"OPS-410",supplierId:"sup-greenline",supplierName:"Greenline Workplace Co.",items:lines("cat-chair","Ergonomic desk chair",565,12),amount:6780,status:"Approved",budgetId:"bud-operations",submittedAt:"2026-12-03T11:20:00.000Z",approvedAt:"2026-12-04T12:10:00.000Z" },
 { _id:"req-0477",requestNumber:"REQ-2026-0477",title:"Workstation upgrades",description:"Monitor replacements for the design team.",requester:"Aria Thompson",department:"Design",costCenter:"DSN-204",supplierId:"sup-orbit",supplierName:"Orbit Office Supply",items:lines("cat-monitor","27-inch monitor",430,12),amount:5160,status:"Pending approval",budgetId:"bud-marketing",submittedAt:"2026-12-03T09:20:00.000Z" },
 { _id:"req-0476",requestNumber:"REQ-2026-0476",title:"Developer support plan",description:"Annual technical support plan.",requester:"Lucas Moore",department:"Engineering",costCenter:"ENG-120",supplierId:"sup-northstar",supplierName:"Northstar Cloud Systems",items:lines("cat-support","Annual support contract",12600,1),amount:12600,status:"Draft",budgetId:"bud-engineering" }
];
export const purchaseOrders: PurchaseOrderRecord[] = [
 { _id:"po-2026-0214",poNumber:"PO-2026-0214",requisitionId:"req-seed-0214",requestNumber:"REQ-2026-0469",supplierId:"sup-pixel",supplierName:"Pixel & Type Studio",amount:4200,department:"Marketing",status:"Issued",items:lines("cat-fonts","Brand font bundle",395,10),issuedAt:"2026-12-02T10:00:00.000Z" },
 { _id:"po-2026-0213",poNumber:"PO-2026-0213",requisitionId:"req-seed-0213",requestNumber:"REQ-2026-0465",supplierId:"sup-greenline",supplierName:"Greenline Workplace Co.",amount:6780,department:"Operations",status:"Received",items:lines("cat-chair","Ergonomic desk chair",565,12),issuedAt:"2026-11-29T11:00:00.000Z" },
 { _id:"po-2026-0212",poNumber:"PO-2026-0212",requisitionId:"req-seed-0212",requestNumber:"REQ-2026-0458",supplierId:"sup-northstar",supplierName:"Northstar Cloud Systems",amount:12600,department:"Engineering",status:"Issued",items:lines("cat-support","Annual support contract",12600,1),issuedAt:"2026-11-25T09:00:00.000Z" }
];
export const invoices: InvoiceRecord[] = [
 { _id:"inv-5012",invoiceNumber:"INV-NS-5012",supplierId:"sup-northstar",supplierName:"Northstar Cloud Systems",poNumber:"PO-2026-0212",amount:12600,invoiceDate:"2026-12-02",dueDate:"2027-01-01",matchStatus:"Matched",status:"In review",description:"Annual support contract · December",assignedTo:"Jordan Davis" },
 { _id:"inv-5011",invoiceNumber:"INV-PX-5011",supplierId:"sup-pixel",supplierName:"Pixel & Type Studio",poNumber:"PO-2026-0214",amount:4200,invoiceDate:"2026-12-01",dueDate:"2026-12-31",matchStatus:"Matched",status:"New",description:"Brand font bundle",assignedTo:"Unassigned" },
 { _id:"inv-5010",invoiceNumber:"INV-OR-5010",supplierId:"sup-orbit",supplierName:"Orbit Office Supply",poNumber:"PO-2026-0199",amount:5400,invoiceDate:"2026-11-27",dueDate:"2026-12-27",matchStatus:"Variance",status:"On hold",description:"Monitor invoice differs from purchase order.",assignedTo:"Jordan Davis" },
 { _id:"inv-5009",invoiceNumber:"INV-SM-5009",supplierId:"sup-summit",supplierName:"Summit People Services",poNumber:"—",amount:2400,invoiceDate:"2026-11-25",dueDate:"2026-12-25",matchStatus:"Unmatched",status:"New",description:"Workshop services; no PO reference provided.",assignedTo:"Unassigned" },
 { _id:"inv-5008",invoiceNumber:"INV-GL-5008",supplierId:"sup-greenline",supplierName:"Greenline Workplace Co.",poNumber:"PO-2026-0213",amount:6780,invoiceDate:"2026-11-20",dueDate:"2026-12-20",matchStatus:"Matched",status:"Approved",description:"Ergonomic equipment shipment",assignedTo:"Maya Chen" },
 { _id:"inv-5007",invoiceNumber:"INV-PX-5007",supplierId:"sup-pixel",supplierName:"Pixel & Type Studio",poNumber:"PO-2026-0185",amount:3600,invoiceDate:"2026-11-12",dueDate:"2026-12-12",matchStatus:"Matched",status:"Paid (simulated)",description:"Design suite seats · Q4",assignedTo:"Jordan Davis" }
];
export const budgets: BudgetRecord[] = [
 { _id:"bud-engineering",budgetName:"Engineering · Platform",department:"Engineering",owner:"Priya Shah",period:"FY 2026",allocated:140000,committed:98400,status:"On track" },
 { _id:"bud-marketing",budgetName:"Marketing · Brand & Growth",department:"Marketing",owner:"Jordan Davis",period:"FY 2026",allocated:90000,committed:62800,status:"Watch" },
 { _id:"bud-people",budgetName:"People · Team Experience",department:"People",owner:"Sofia Patel",period:"FY 2026",allocated:65000,committed:38100,status:"On track" },
 { _id:"bud-operations",budgetName:"Operations · Workplace",department:"Operations",owner:"Oliver Brooks",period:"FY 2026",allocated:105000,committed:90400,status:"Watch" }
];
export const approvals: ApprovalRecord[] = [
 { _id:"approval-0481",requisitionId:"req-0481",requestNumber:"REQ-2026-0481",approver:"Jordan Davis",state:"Pending",comment:"" },
 { _id:"approval-0477",requisitionId:"req-0477",requestNumber:"REQ-2026-0477",approver:"Jordan Davis",state:"Pending",comment:"" },
 { _id:"approval-0480",requisitionId:"req-0480",requestNumber:"REQ-2026-0480",approver:"Jordan Davis",state:"Approved",comment:"Within department budget." },
 { _id:"approval-0479",requisitionId:"req-0479",requestNumber:"REQ-2026-0479",approver:"Jordan Davis",state:"Rejected",comment:"Please attach the updated event estimate." }
];
export const auditEvents: AuditEventRecord[] = [
 { _id:"audit-seed-1",entityType:"requisition",entityId:"req-0480",action:"Approved",actor:"Jordan Davis",details:"Request approved within Engineering budget.",occurredAt:"2026-12-05T09:05:00.000Z" },
 { _id:"audit-seed-2",entityType:"requisition",entityId:"req-0479",action:"Rejected",actor:"Jordan Davis",details:"Please attach the updated event estimate.",occurredAt:"2026-12-04T12:00:00.000Z" }
];
