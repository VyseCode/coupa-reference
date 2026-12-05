"use client";

const navigation = [
  { title: "WORKSPACE", items: [["⌂", "Overview"], ["▤", "Requisitions", "12"], ["▣", "Purchase orders", "8"], ["♧", "Invoices", "6"]] },
  { title: "SUPPLIERS & SOURCING", items: [["◉", "Suppliers"], ["▦", "Catalog"], ["↗", "Sourcing events"]] },
  { title: "MANAGE", items: [["✓", "Approvals", "4"], ["◫", "Budgets"], ["▥", "Spend analytics"]] },
] as const;

const requests = [
  { id: "REQ-2026-0481", title: "Design software renewal", requester: "Maya Chen", department: "Marketing", amount: "$8,400.00", date: "Dec 05, 2026", status: "Pending approval", tone: "amber", initials: "MC" },
  { id: "REQ-2026-0480", title: "Cloud infrastructure credits", requester: "Noah Williams", department: "Engineering", amount: "$24,000.00", date: "Dec 05, 2026", status: "Approved", tone: "green", initials: "NW" },
  { id: "REQ-2026-0479", title: "Team offsite catering", requester: "Sofia Patel", department: "People", amount: "$3,250.00", date: "Dec 04, 2026", status: "Needs changes", tone: "red", initials: "SP" },
  { id: "REQ-2026-0478", title: "Ergonomic equipment", requester: "Oliver Brooks", department: "Operations", amount: "$6,780.00", date: "Dec 04, 2026", status: "Approved", tone: "green", initials: "OB" },
];

function Mark({ children }: { children: React.ReactNode }) { return <span className="nav-mark" aria-hidden="true">{children}</span>; }
function Status({ children, tone }: { children: React.ReactNode; tone: string }) { return <span className={`status status-${tone}`}><i />{children}</span>; }

export default function ProcurementWorkspace() {
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">c</div><span>coupa</span><em>reference</em></div>
      <div className="topbar-divider" />
      <button className="workspace-switch"><span className="workspace-dot" /> Acme Studio <span className="chevron">⌄</span></button>
      <div className="topbar-spacer" />
      <button className="top-icon" aria-label="Search">⌕</button><button className="top-icon" aria-label="Help">?</button><button className="notification-button" aria-label="Notifications">♧<b>3</b></button>
      <div className="user-menu"><div className="avatar avatar-red">JD</div><span><strong>Jordan Davis</strong><small>Finance admin</small></span><span className="chevron">⌄</span></div>
    </header>
    <div className="workspace-layout">
      <aside className="sidebar">
        <div className="sidebar-org"><span className="org-icon">A</span><span><strong>Acme Studio</strong><small>Procurement workspace</small></span><span className="chevron">⌄</span></div>
        <div className="nav-scroll">{navigation.map(group => <section className="nav-group" key={group.title}><div className="nav-group-title">{group.title}</div>{group.items.map(([icon, label, badge]) => <button key={label} className={`nav-item ${label === "Overview" ? "active" : ""}`}><Mark>{icon}</Mark><span>{label}</span>{badge && <b className="nav-count">{badge}</b>}</button>)}</section>)}</div>
        <div className="sidebar-bottom"><button className="nav-item"><Mark>⚙</Mark><span>Settings</span></button><div className="demo-note"><span className="demo-dot"/><div><strong>Demo workspace</strong><small>Illustrative data only</small></div></div></div>
      </aside>
      <main className="main-content">
        <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>Overview</strong><span className="breadcrumb-date">Saturday, December 5, 2026</span></div>
        <div className="page-heading"><div><div className="eyebrow">SATURDAY · DECEMBER 5, 2026</div><h1>Good morning, Jordan <span>✦</span></h1><p>Here’s what’s happening across your spend workspace.</p></div><div className="heading-actions"><button className="button button-secondary">⇩ <span>Export</span></button><button className="button button-primary">＋ <span>New request</span></button></div></div>
        <div className="demo-banner"><span className="banner-icon">ⓘ</span><div><strong>Demo environment</strong><span> All names, suppliers, and monetary amounts are fictional and for demonstration only.</span></div><button aria-label="Dismiss">×</button></div>
        <section className="metric-grid">
          <article className="metric-card"><div className="metric-top"><span>Committed spend</span><span className="metric-icon icon-red">↗</span></div><div className="metric-value">$284,650<span>.00</span></div><div className="metric-foot"><span className="trend-up">↗ 8.2%</span><span>vs. last quarter</span><span className="metric-period">Q4 2026</span></div><div className="sparkline spark-red"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></article>
          <article className="metric-card"><div className="metric-top"><span>Open requisitions</span><span className="metric-icon icon-amber">▤</span></div><div className="metric-value">12</div><div className="metric-foot"><span className="metric-highlight">4 need your attention</span><span className="metric-period">This month</span></div><div className="mini-progress"><span style={{ width: "62%" }}/></div></article>
          <article className="metric-card"><div className="metric-top"><span>Pending approvals</span><span className="metric-icon icon-blue">✓</span></div><div className="metric-value">4</div><div className="metric-foot"><span>Oldest request <b>2 days</b></span><span className="metric-period">Across 3 teams</span></div><div className="approval-avatars"><span className="avatar avatar-blue">MC</span><span className="avatar avatar-green">SP</span><span className="avatar avatar-gold">OB</span><span className="avatar avatar-more">+1</span></div></article>
          <article className="metric-card"><div className="metric-top"><span>Budget available</span><span className="metric-icon icon-green">◫</span></div><div className="metric-value">$115,350<span>.00</span></div><div className="metric-foot"><span>of $400,000 allocated</span><span className="metric-period">72% used</span></div><div className="mini-progress budget-progress"><span style={{ width: "72%" }}/></div></article>
        </section>
        <section className="content-grid">
          <article className="panel requests-panel"><div className="panel-header"><div><h2>Recent requisitions</h2><p>Track purchase requests across your organization</p></div><button className="text-button">View all <span>→</span></button></div><div className="table-toolbar"><div className="search-box"><span>⌕</span><input aria-label="Search requisitions" placeholder="Search requisitions…"/></div><button className="filter-button">☷ <span>Filters</span><b>2</b></button><button className="table-menu" aria-label="Table options">···</button></div><div className="table-wrap"><table><thead><tr><th><input type="checkbox" aria-label="Select all"/></th><th>REQUEST</th><th>REQUESTER</th><th>DEPARTMENT</th><th>AMOUNT</th><th>STATUS</th><th></th></tr></thead><tbody>{requests.map(row => <tr key={row.id}><td><input type="checkbox" aria-label={`Select ${row.id}`}/></td><td><strong className="request-title">{row.title}</strong><small className="request-id">{row.id}</small></td><td><span className="requester"><span className="avatar avatar-small">{row.initials}</span>{row.requester}</span></td><td>{row.department}</td><td className="amount-cell">{row.amount}</td><td><Status tone={row.tone}>{row.status}</Status></td><td><button className="row-menu" aria-label={`Actions for ${row.id}`}>···</button></td></tr>)}</tbody></table></div><div className="panel-footer"><span>Showing <b>1–4</b> of <b>12</b> requisitions</span><div><button disabled>←</button><button className="page-current">1</button><button>2</button><button>3</button><button>→</button></div></div></article>
          <div className="right-rail">
            <article className="panel approvals-panel"><div className="panel-header"><div><h2>Needs your approval</h2><p>Requests waiting for your review</p></div><span className="approval-count">4</span></div><div className="approval-list"><div className="approval-row"><div className="approval-type type-red">▤</div><div className="approval-details"><strong>Design software renewal</strong><span>Maya Chen · Marketing</span><small>Submitted 2 hours ago</small></div><b>$8,400</b></div><div className="approval-row"><div className="approval-type type-blue">♧</div><div className="approval-details"><strong>Annual support contract</strong><span>Lucas Moore · IT</span><small>Submitted yesterday</small></div><b>$12,600</b></div><div className="approval-row"><div className="approval-type type-gold">▣</div><div className="approval-details"><strong>Workstation upgrades</strong><span>Aria Thompson · Design</span><small>Submitted 2 days ago</small></div><b>$5,200</b></div></div><button className="approval-link">Go to approval inbox <span>→</span></button></article>
            <article className="panel spend-panel"><div className="panel-header"><div><h2>Spend by category</h2><p>Committed spend · Q4 2026</p></div><button className="select-period">This quarter⌄</button></div><div className="spend-content"><div className="donut" aria-label="Spend by category chart"><div><strong>$284.7k</strong><small>Total spend</small></div></div><div className="legend"><div><i className="legend-red"/><span>Software</span><b>$118k</b><small>41%</small></div><div><i className="legend-blue"/><span>Operations</span><b>$72k</b><small>25%</small></div><div><i className="legend-amber"/><span>Marketing</span><b>$54k</b><small>19%</small></div><div><i className="legend-gray"/><span>Other</span><b>$40k</b><small>15%</small></div></div></div></article>
          </div>
        </section>
        <footer className="page-footer"><span>Acme Studio · Spend workspace</span><span>Illustrative data only · No real purchases or payments</span></footer>
      </main>
    </div>
  </div>;
}
