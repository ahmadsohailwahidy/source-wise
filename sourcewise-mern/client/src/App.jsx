import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  FileBarChart2,
  FileSpreadsheet,
  Filter,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Trash2,
  TrendingDown,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { request, getToken, setToken, downloadReport } from "./lib/api.js";
import { EntityForm } from "./components/EntityForm.jsx";

const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n || 0);
const date = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
const short = (s) => (s || "").toString().trim();
function Pill({ children, tone = "default" }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}
const fitTone = (s) =>
  s === "Meets requirements"
    ? "success"
    : s === "Does not meet"
      ? "danger"
      : s === "Partial match"
        ? "warning"
        : "muted";
const verifyTone = (s) => (s === "Manually checked" ? "success" : "muted");
function Brand({ small = false }) {
  return (
    <div className={`brand ${small ? "small" : ""}`}>
      <span className="brand-mark">
        <SlidersHorizontal size={23} strokeWidth={2.5} />
      </span>
      <div className="brand-copy">
        <strong>
          sourcewise<span className="brand-dot">.</span>
        </strong>
        {!small && <small>PROCUREMENT STUDIO</small>}
      </div>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await request("/auth/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });
      setToken(result.token);
      onLogin(result.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="login-screen">
      <div className="login-glow" />
      <div className="login-shell">
        <div className="login-intro">
          <Brand />
          <span className="intro-kicker">
            <span className="live-dot" /> SOURCING INTELLIGENCE PLATFORM
          </span>
          <h1>
            Better sourcing.
            <br />
            <em>Smarter decisions.</em>
          </h1>
          <p>
            Organize suppliers, evaluate evidence, compare landed costs, and
            create procurement-ready reports — all in one workspace.
          </p>
          <div className="login-bullets">
            <div>
              <CheckCircle2 /> Evidence-based quotations
            </div>
            <div>
              <CheckCircle2 /> Transparent cost comparisons
            </div>
            <div>
              <CheckCircle2 /> Excel reports & optional AI insights
            </div>
          </div>
          <div className="intro-bottom">
            Built with MongoDB, Express, React & Node.js
          </div>
        </div>
        <div className="login-panel">
          <div className="login-panel-head">
            <span className="eyebrow">WELCOME BACK</span>
            <h2>Sign in to SourceWise</h2>
            <p>Enter the admin credentials configured in server/.env.</p>
          </div>
          <form onSubmit={submit} className="login-form">
            <label className="field">
              <span>Email address</span>
              <input
                autoComplete="username"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@example.com"
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••••••"
              />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button className="btn primary large" disabled={busy}>
              {busy ? "Signing in..." : "Access dashboard"}{" "}
              <ArrowRight size={18} />
            </button>
          </form>
          <div className="login-tip">
            <ShieldCheck size={18} /> Your data stays in your own MongoDB
            instance. Optional AI analysis requires explicitly configured
            credentials.
          </div>
        </div>
      </div>
    </div>
  );
}
const navItems = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "suppliers", label: "Suppliers", icon: Store },
  { id: "quotes", label: "Quotations", icon: ClipboardList },
  { id: "compare", label: "Compare & reports", icon: BarChart3 },
];
function Sidebar({
  page,
  setPage,
  totals,
  onLogout,
  mobileOpen,
  setMobileOpen,
}) {
  return (
    <>
      <div
        className={`mobile-overlay ${mobileOpen ? "visible" : ""}`}
        onClick={() => setMobileOpen(false)}
      />
      <aside className={`sidebar ${mobileOpen ? "opened" : ""}`}>
        <Brand />
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-button ${page === item.id ? "active" : ""}`}
              onClick={() => {
                setPage(item.id);
                setMobileOpen(false);
              }}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              {["products", "suppliers", "quotes"].includes(item.id) && (
                <span className="nav-count">{totals[item.id] ?? 0}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <div className="side-hint">
            <Sparkles size={19} />
            <strong>Research, not guesswork.</strong>
            <p>
              Only mark evidence manually checked when you have actually
              verified it.
            </p>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={18} /> Sign out
          </button>
          <p className="build-tag">SOURCEWISE / MERN EDITION 1.0</p>
        </div>
      </aside>
    </>
  );
}
function Metric({ icon: Icon, title, value, sub, tone }) {
  return (
    <div className="metric-card">
      <span className={`metric-icon ${tone || ""}`}>
        <Icon size={20} />
      </span>
      <span className="metric-title">{title}</span>
      <strong className="metric-number">{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}
function Empty({ icon: Icon = Package, title, body, action }) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon size={30} />
      </span>
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}
function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Dashboard({ data, setPage, onAdd, onCompare }) {
  const { products, suppliers, quotes, summary } = data;
  const recent = [...quotes]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  const namedSupplier = (id) =>
    suppliers.find((s) => s._id === (id?._id || id))?.name ||
    "Unknown supplier";
  return (
    <div className="stack">
      <div className="welcome-banner">
        <div className="banner-text">
          <span className="banner-eyebrow">
            <Zap size={14} /> YOUR SOURCING WORKSPACE
          </span>
          <h2>
            Make every quote <em>count.</em>
          </h2>
          <p>
            Turn scattered supplier research into clear, defensible procurement
            decisions.
          </p>
          <div className="banner-actions">
            <button className="btn white" onClick={() => onAdd("products")}>
              <Plus size={17} /> Add a product
            </button>
            <button
              className="btn banner-ghost"
              onClick={() => setPage("compare")}
            >
              Open comparison <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <div className="banner-visual">
          <div className="banner-window">
            <div className="window-dots">
              <i />
              <i />
              <i />
            </div>
            <div className="window-row">
              <span className="fake-dot blue" />
              <div>
                <b />
                <small />
              </div>
              <span className="fake-pill" />
            </div>
            <div className="window-row">
              <span className="fake-dot green" />
              <div>
                <b />
                <small />
              </div>
              <span className="fake-pill" />
            </div>
            <div className="window-row">
              <span className="fake-dot orange" />
              <div>
                <b />
                <small />
              </div>
              <span className="fake-pill" />
            </div>
          </div>
          <div className="banner-float">
            <TrendingDown size={16} /> Compare landed cost
          </div>
        </div>
      </div>
      <div className="metrics-grid">
        <Metric
          icon={Package}
          title="Products"
          value={summary.products}
          sub="Requirements tracked"
          tone="blue"
        />
        <Metric
          icon={Store}
          title="Suppliers"
          value={summary.suppliers}
          sub="In your research network"
          tone="violet"
        />
        <Metric
          icon={ClipboardList}
          title="Quotations"
          value={summary.quotes}
          sub="Price records"
          tone="orange"
        />
        <Metric
          icon={ShieldCheck}
          title="Checked sources"
          value={summary.verified}
          sub="Manually verified"
          tone="green"
        />
      </div>
      <div className="dashboard-cols">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Active research</h3>
              <p>Track products and sourcing progress</p>
            </div>
            <button className="text-action" onClick={() => setPage("products")}>
              View all <ArrowUpRight size={16} />
            </button>
          </div>
          {products.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>QUANTITY</th>
                    <th>STAGE</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 5).map((p) => (
                    <tr key={p._id}>
                      <td>
                        <strong>{p.name}</strong>
                        <span className="cell-sub">{p.category}</span>
                      </td>
                      <td>{p.quantity}</td>
                      <td>
                        <Pill tone="muted">{p.status}</Pill>
                      </td>
                      <td>
                        <button
                          className="row-link"
                          title="Compare"
                          onClick={() => onCompare(p._id)}
                        >
                          <ArrowUpRight size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty
              title="No products yet"
              body="Start by entering a product and its purchasing requirements."
              action={
                <button
                  className="btn primary"
                  onClick={() => onAdd("products")}
                >
                  <Plus size={16} /> New product
                </button>
              }
            />
          )}
        </div>
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Latest quotations</h3>
              <p>Recently entered sourcing evidence</p>
            </div>
            <button className="text-action" onClick={() => setPage("quotes")}>
              View all <ArrowUpRight size={16} />
            </button>
          </div>
          {recent.length ? (
            <div className="activity-list">
              {recent.map((q) => (
                <div className="activity-item" key={q._id}>
                  <span className="activity-icon">
                    <FileSpreadsheet size={18} />
                  </span>
                  <div className="activity-copy">
                    <strong>{namedSupplier(q.supplier)}</strong>
                    <small>
                      {products.find(
                        (p) => p._id === (q.product?._id || q.product),
                      )?.name || "Product removed"}{" "}
                      · {date(q.createdAt)}
                    </small>
                  </div>
                  <b>
                    {money(q.unitPrice)}
                    <small>/ unit</small>
                  </b>
                </div>
              ))}
            </div>
          ) : (
            <Empty
              icon={FileSpreadsheet}
              title="No quotations yet"
              body="Record supplier evidence to start comparing total costs."
              action={
                <button
                  className="btn outline"
                  disabled={!products.length || !suppliers.length}
                  onClick={() => onAdd("quotes")}
                >
                  <Plus size={16} /> Add quote
                </button>
              }
            />
          )}
        </div>
      </div>
      <div className="notice-row">
        <InfoIcon />
        <div>
          <strong>A reliable comparison starts with reliable sources.</strong>
          <span>
            Use actual supplier quotations or public listings, record the
            original URL and date, and independently confirm the information
            before purchasing.
          </span>
        </div>
      </div>
    </div>
  );
}
function InfoIcon() {
  return <CircleAlert size={21} />;
}

function RecordPage({ type, data, onAdd, onEdit, onRemove, onCompare }) {
  const [filter, setFilter] = useState("");
  const { products, suppliers, quotes } = data;
  const map = {
    products: {
      title: "Products & requirements",
      sub: "Create a precise record of what you need to purchase.",
      cta: "New product",
      icon: Package,
    },
    suppliers: {
      title: "Supplier directory",
      sub: "Build your own directory of vendors and contacts.",
      cta: "New supplier",
      icon: Store,
    },
    quotes: {
      title: "Supplier quotations",
      sub: "Capture quotes, source links, specifications and delivery terms.",
      cta: "New quotation",
      icon: FileSpreadsheet,
    },
  };
  const cfg = map[type];
  const list = { products, suppliers, quotes }[type];
  const productName = (id) =>
    products.find((i) => i._id === (id?._id || id))?.name || "—";
  const supplierName = (id) =>
    suppliers.find((i) => i._id === (id?._id || id))?.name || "—";
  const shown = list.filter((r) =>
    JSON.stringify(r).toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <div className="stack">
      <SectionHeading
        eyebrow="RESEARCH LIBRARY"
        title={cfg.title}
        description={cfg.sub}
        action={
          <button className="btn primary" onClick={() => onAdd(type)}>
            <Plus size={17} />
            {cfg.cta}
          </button>
        }
      />
      <div className="panel">
        <div className="table-toolbar">
          <div className="table-count">
            <span className="count-number">{list.length}</span> total records
          </div>
          <label className="search-field">
            <Search size={17} />
            <input
              placeholder={`Search ${type}...`}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </label>
        </div>
        {shown.length ? (
          <div className="table-scroll">
            <table className="data-table full">
              <thead>
                <tr>
                  {type === "products" ? (
                    <>
                      <th>PRODUCT</th>
                      <th>QUANTITY</th>
                      <th>BUDGET</th>
                      <th>STATUS</th>
                      <th>UPDATED</th>
                    </>
                  ) : type === "suppliers" ? (
                    <>
                      <th>SUPPLIER</th>
                      <th>LOCATION</th>
                      <th>CONTACT</th>
                      <th>WEBSITE</th>
                      <th>CREATED</th>
                    </>
                  ) : (
                    <>
                      <th>PRODUCT</th>
                      <th>SUPPLIER</th>
                      <th>UNIT PRICE</th>
                      <th>FIT</th>
                      <th>VERIFICATION</th>
                      <th>RECORDED</th>
                    </>
                  )}
                  <th className="right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r._id}>
                    {type === "products" ? (
                      <>
                        <td>
                          <strong>{r.name}</strong>
                          <span className="cell-sub">
                            {r.category}
                            {r.sku ? " · " + r.sku : ""}
                          </span>
                        </td>
                        <td>{r.quantity}</td>
                        <td>{r.budget ? money(r.budget) : "—"}</td>
                        <td>
                          <Pill tone="muted">{r.status}</Pill>
                        </td>
                        <td>{date(r.updatedAt)}</td>
                      </>
                    ) : type === "suppliers" ? (
                      <>
                        <td>
                          <strong>{r.name}</strong>
                          <span className="cell-sub">
                            {r.notes?.slice(0, 65)}
                          </span>
                        </td>
                        <td>{r.location || "—"}</td>
                        <td>{r.email || r.contactName || "—"}</td>
                        <td>
                          {r.website ? (
                            <a
                              href={r.website}
                              target="_blank"
                              rel="noreferrer"
                              className="source-link"
                            >
                              Open link <ArrowUpRight size={13} />
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>{date(r.createdAt)}</td>
                      </>
                    ) : (
                      <>
                        <td>
                          <strong>{productName(r.product)}</strong>
                        </td>
                        <td>{supplierName(r.supplier)}</td>
                        <td>
                          <strong>{money(r.unitPrice)}</strong>
                        </td>
                        <td>
                          <Pill tone={fitTone(r.fit)}>{r.fit}</Pill>
                        </td>
                        <td>
                          <Pill tone={verifyTone(r.verification)}>
                            {r.verification}
                          </Pill>
                        </td>
                        <td>{date(r.observedAt)}</td>
                      </>
                    )}
                    <td className="right">
                      <div className="table-actions">
                        {type === "products" && (
                          <button
                            className="tiny-action"
                            title="Compare quotes"
                            onClick={() => onCompare(r._id)}
                          >
                            <BarChart3 size={16} />
                          </button>
                        )}
                        <button
                          className="tiny-action"
                          title="Edit"
                          onClick={() => onEdit(type, r)}
                        >
                          <MoreHorizontal size={18} />
                        </button>
                        <button
                          className="tiny-action danger"
                          title="Delete"
                          onClick={() => onRemove(type, r)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            icon={cfg.icon}
            title={filter ? "No matching records" : `No ${type} yet`}
            body={
              filter
                ? "Try a different search query."
                : "Create your first record to begin organizing sourcing research."
            }
            action={
              !filter ? (
                <button className="btn primary" onClick={() => onAdd(type)}>
                  <Plus size={16} />
                  {cfg.cta}
                </button>
              ) : null
            }
          />
        )}
      </div>
      <div className="footnote">
        <CircleAlert size={17} /> Records are entered by users. SourceWise does
        not scrape supplier sites or verify price availability automatically.
      </div>
    </div>
  );
}

function ComparePage({
  data,
  selectedProduct,
  setSelectedProduct,
  comparison,
  loading,
  onAdd,
  onAnalysis,
  analysis,
  analyzing,
  onExport,
}) {
  const { products } = data;
  const rows = comparison?.rows || [];
  const best = comparison?.recommendedId
    ? rows.find((r) => r._id === comparison.recommendedId)
    : null;
  const totals = rows.map((r) => r.total);
  const low = totals.length ? Math.min(...totals) : 0;
  const high = totals.length ? Math.max(...totals) : 0;
  const product = comparison?.product;
  return (
    <div className="stack">
      <SectionHeading
        eyebrow="DECISION SUPPORT"
        title="Compare & report"
        description="Analyze landed costs, delivery and warranty — without losing sight of source reliability."
        action={
          <div className="heading-actions">
            <button
              className="btn outline"
              disabled={!selectedProduct || !rows.length}
              onClick={() => onExport("csv")}
            >
              <ArrowDownToLine size={17} /> CSV
            </button>
            <button
              className="btn primary"
              disabled={!selectedProduct || !rows.length}
              onClick={() => onExport("xlsx")}
            >
              <FileSpreadsheet size={17} /> Excel report
            </button>
          </div>
        }
      />
      <div className="compare-selector">
        <div>
          <span className="eyebrow">SELECT REQUIREMENT</span>
          <label className="select-wrap">
            <Package size={18} />
            <select
              value={selectedProduct || ""}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <option value="">Choose a product...</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </label>
        </div>
        <div className="compare-selector-side">
          <span>REPORT CURRENCY</span>
          <strong>USD</strong>
        </div>
      </div>
      {!products.length ? (
        <Empty
          icon={Package}
          title="Add a product to get started"
          body="Create a product, suppliers, and quotes. Then come back to compare."
          action={
            <button className="btn primary" onClick={() => onAdd("products")}>
              <Plus size={16} /> Add product
            </button>
          }
        />
      ) : loading ? (
        <div className="load-state">
          <RefreshCw className="spin" /> Loading comparison...
        </div>
      ) : !product ? (
        <Empty
          title="Choose a product"
          body="Select a product above to open the comparison workspace."
        />
      ) : (
        <>
          <div className="compare-stats">
            <div>
              <span>REQUIRED QUANTITY</span>
              <strong>{product.quantity.toLocaleString()}</strong>
              <small>units</small>
            </div>
            <div>
              <span>RECORDED OFFERS</span>
              <strong>{rows.length}</strong>
              <small>supplier quotations</small>
            </div>
            <div>
              <span>LOWEST LANDED COST</span>
              <strong>{rows.length ? money(low) : "—"}</strong>
              <small>Not necessarily an eligible offer</small>
            </div>
            <div>
              <span>PROJECT BUDGET</span>
              <strong>
                {product.budget ? money(product.budget) : "Not set"}
              </strong>
              <small>USD · user entered</small>
            </div>
          </div>
          {!rows.length ? (
            <Empty
              icon={FileSpreadsheet}
              title="No quotations for this product"
              body="Create a supplier quotation, including its original URL and source date, to begin comparing."
              action={
                <button className="btn primary" onClick={() => onAdd("quotes")}>
                  <Plus size={16} /> Add a quote
                </button>
              }
            />
          ) : (
            <>
              <div className="dashboard-cols comparison-panels">
                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h3>Total landed cost</h3>
                      <p>Estimated total for {product.quantity} units · USD</p>
                    </div>
                    <Pill tone="muted">User-entered data</Pill>
                  </div>
                  <div className="cost-bars">
                    {rows.map((r, i) => (
                      <div key={r._id} className="cost-item">
                        <div className="cost-item-top">
                          <div>
                            <span
                              className={`cost-rank ${i === 0 ? "first" : ""}`}
                            >
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <strong>
                              {r.supplier?.name || "Unknown supplier"}
                            </strong>
                          </div>
                          <b>{money(r.total)}</b>
                        </div>
                        <div className="bar-track">
                          <span
                            style={{
                              width: `${Math.max(3, high ? (100 * r.total) / high : 0)}%`,
                            }}
                            className={
                              r.eligible ? "bar-fill eligible" : "bar-fill"
                            }
                          />
                        </div>
                        <div className="cost-meta">
                          <span>
                            {r.eligible
                              ? "Eligible fit"
                              : "Not confirmed eligible"}
                          </span>
                          <span>
                            {r.leadDays == null
                              ? "Lead time unknown"
                              : `${r.leadDays} day lead time`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="panel summary-panel">
                  <div className="panel-header">
                    <div>
                      <h3>Review outcome</h3>
                      <p>Eligibility before recommendation</p>
                    </div>
                    <ShieldCheck size={20} color="#2f8e6c" />
                  </div>
                  {best ? (
                    <>
                      <div className="recommended">
                        <span className="rec-caption">
                          <CircleCheck size={17} /> Highest-scoring manually
                          checked eligible quote
                        </span>
                        <h3>{best.supplier?.name}</h3>
                        <strong>{money(best.total)}</strong>
                        <p>
                          Score: {best.score}/100. This is a decision aid, not
                          proof of real-time availability.
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="not-ready">
                      <CircleAlert size={22} />
                      <h4>No verified recommendation yet</h4>
                      <p>
                        At least one offer must meet the requirements and have a
                        manually checked source before a recommendation is
                        displayed.
                      </p>
                    </div>
                  )}
                  <div className="score-explainer">
                    <div>
                      <span>Cost</span>
                      <b>60%</b>
                    </div>
                    <div>
                      <span>Lead time</span>
                      <b>25%</b>
                    </div>
                    <div>
                      <span>Warranty</span>
                      <b>15%</b>
                    </div>
                  </div>
                  <p className="tiny-muted">
                    Unknown lead time scores zero. Check stock, product fit and
                    minimum order quantity before purchasing.
                  </p>
                </div>
              </div>
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h3>Detailed quote comparison</h3>
                    <p>Click original links and verify supplier evidence</p>
                  </div>
                  <button
                    className="btn outline small"
                    onClick={() => onAdd("quotes")}
                  >
                    <Plus size={15} /> Add quote
                  </button>
                </div>
                <div className="table-scroll">
                  <table className="data-table full compare-table">
                    <thead>
                      <tr>
                        <th>SUPPLIER</th>
                        <th>LANDED TOTAL</th>
                        <th>PER UNIT</th>
                        <th>LEAD</th>
                        <th>FIT</th>
                        <th>SOURCE CHECK</th>
                        <th>SCORE</th>
                        <th>ORIGINAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r._id}>
                          <td>
                            <strong>{r.supplier?.name || "—"}</strong>
                            <span className="cell-sub">
                              {r.issues.slice(0, 2).join(" · ") ||
                                "No recorded warnings"}
                            </span>
                          </td>
                          <td>
                            <strong>{money(r.total)}</strong>
                          </td>
                          <td>{money(r.perUnit)}</td>
                          <td>
                            {r.leadDays == null ? "—" : `${r.leadDays} d`}
                          </td>
                          <td>
                            <Pill tone={fitTone(r.fit)}>{r.fit}</Pill>
                          </td>
                          <td>
                            <Pill tone={verifyTone(r.verification)}>
                              {r.verification}
                            </Pill>
                          </td>
                          <td>{r.score ?? "—"}</td>
                          <td>
                            {r.sourceUrl ? (
                              <a
                                className="source-link"
                                href={r.sourceUrl}
                                rel="noreferrer"
                                target="_blank"
                              >
                                Source <ArrowUpRight size={14} />
                              </a>
                            ) : (
                              "Not added"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
          <div className="panel analysis-panel">
            <div className="analysis-head">
              <div className="ai-icon">
                <Sparkles size={20} />
              </div>
              <div>
                <h3>Analysis assistant</h3>
                <p>
                  Rule-based summary by default; optionally enable AI from the
                  server.
                </p>
              </div>
              <button
                className="btn outline"
                onClick={onAnalysis}
                disabled={analyzing || !rows.length}
              >
                <Sparkles size={16} />
                {analyzing ? "Analyzing..." : "Analyze quotes"}
              </button>
            </div>
            {analysis ? (
              <div className="analysis-result">
                <Pill
                  tone={analysis.mode?.startsWith("AI-") ? "success" : "muted"}
                >
                  {analysis.mode}
                </Pill>
                <p>{analysis.text}</p>
                {analysis.notice && (
                  <small>AI unavailable: {analysis.notice}</small>
                )}
              </div>
            ) : (
              <div className="analysis-hint">
                No automatic recommendation is based on an AI guess. Analysis
                uses the information you enter and highlights what remains
                uncertain.
              </div>
            )}
          </div>
          <div className="footnote">
            <CircleAlert size={17} />
            {comparison?.disclaimer}
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const [email, setEmail] = useState("");
  const [page, setPage] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [data, setData] = useState({
    products: [],
    suppliers: [],
    quotes: [],
    summary: { products: 0, suppliers: 0, quotes: 0, verified: 0 },
  });
  const [selectedProduct, setSelectedProduct] = useState("");
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [busy, setBusy] = useState(false);
  const notify = (msg, negative = false) => setToast({ msg, negative });
  const logout = () => {
    setToken(null);
    setLoggedIn(false);
    setEmail("");
    setComparison(null);
  };
  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("sourcewise:unauthorized", handler);
    return () => window.removeEventListener("sourcewise:unauthorized", handler);
  }, []);
  const refresh = useCallback(async () => {
    if (!getToken()) return;
    setBusy(true);
    try {
      const [products, suppliers, quotes, summary] = await Promise.all(
        ["/products", "/suppliers", "/quotes", "/summary"].map((url) =>
          request(url),
        ),
      );
      setData({ products, suppliers, quotes, summary });
      setSelectedProduct((prev) =>
        products.some((x) => x._id === prev) ? prev : products[0]?._id || "",
      );
    } catch (err) {
      notify(err.message, true);
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    if (loggedIn) refresh();
  }, [loggedIn, refresh]);
  useEffect(() => {
    if (!loggedIn || !selectedProduct) {
      setComparison(null);
      return;
    }
    let active = true;
    setComparing(true);
    setAnalysis(null);
    request(`/comparison/${selectedProduct}`)
      .then((v) => {
        if (active) setComparison(v);
      })
      .catch((err) => {
        if (active) notify(err.message, true);
      })
      .finally(() => {
        if (active) setComparing(false);
      });
    return () => {
      active = false;
    };
  }, [loggedIn, selectedProduct, data.quotes, data.products]);
  const onSave = async (record) => {
    if (!modal) return;
    setSaving(true);
    try {
      await request(
        `/${modal.type}${modal.record ? "/" + modal.record._id : ""}`,
        { method: modal.record ? "PATCH" : "POST", body: record },
      );
      setModal(null);
      notify("Record saved successfully");
      await refresh();
    } catch (err) {
      throw err;
    } finally {
      setSaving(false);
    }
  };
  const onRemove = async (type, record) => {
    if (
      !window.confirm(
        `Delete this ${type.slice(0, -1)}? This action cannot be undone.`,
      )
    )
      return;
    try {
      await request(`/${type}/${record._id}`, { method: "DELETE" });
      notify("Record deleted");
      await refresh();
    } catch (err) {
      notify(err.message, true);
    }
  };
  const onCompare = (id) => {
    setSelectedProduct(id);
    setPage("compare");
  };
  const onAnalysis = async () => {
    setAnalyzing(true);
    try {
      setAnalysis(
        await request(`/analysis/${selectedProduct}`, {
          method: "POST",
          body: {},
        }),
      );
    } catch (err) {
      notify(err.message, true);
    } finally {
      setAnalyzing(false);
    }
  };
  const onExport = async (ext) => {
    try {
      await downloadReport(selectedProduct, ext);
      notify(`${ext.toUpperCase()} report downloaded`);
    } catch (err) {
      notify(err.message, true);
    }
  };
  const titles = {
    dashboard: "Overview",
    products: "Products",
    suppliers: "Suppliers",
    quotes: "Quotations",
    compare: "Compare & reports",
  };
  if (!loggedIn)
    return (
      <Login
        onLogin={(value) => {
          setEmail(value);
          setLoggedIn(true);
        }}
      />
    );
  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={setPage}
        totals={data.summary}
        onLogout={logout}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-menu"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span className="breadcrumb">
              Workspace <span>/</span> <b>{titles[page]}</b>
            </span>
          </div>
          <div className="topbar-right">
            <span className="live-status">
              <span className="live-dot" /> Local workspace
            </span>
            <button
              className="icon-btn refresh"
              disabled={busy}
              title="Refresh data"
              onClick={refresh}
            >
              <RefreshCw size={17} className={busy ? "spin" : ""} />
            </button>
            <span className="avatar" title={email || "Administrator"}>
              SW
            </span>
          </div>
        </header>
        <main className="content">
          <div className="page-top">
            <div>
              <span className="today-label">
                SOURCEWISE · SOURCING CONTROL CENTER
              </span>
              <h1>{titles[page]}</h1>
            </div>
            <span className="date-label">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
          {page === "dashboard" ? (
            <Dashboard
              data={data}
              setPage={setPage}
              onAdd={(type) => setModal({ type })}
              onCompare={onCompare}
            />
          ) : page === "compare" ? (
            <ComparePage
              data={data}
              selectedProduct={selectedProduct}
              setSelectedProduct={setSelectedProduct}
              comparison={comparison}
              loading={comparing}
              onAdd={(type) => setModal({ type })}
              onAnalysis={onAnalysis}
              analysis={analysis}
              analyzing={analyzing}
              onExport={onExport}
            />
          ) : (
            <RecordPage
              key={page}
              type={page}
              data={data}
              onAdd={(type) => setModal({ type })}
              onEdit={(type, record) => setModal({ type, record })}
              onRemove={onRemove}
              onCompare={onCompare}
            />
          )}
        </main>
        <footer className="app-footer">
          <span>
            © {new Date().getFullYear()} SourceWise · Independent educational
            project
          </span>
          <span>Evidence first. Decisions second.</span>
        </footer>
      </div>
      {modal && (
        <EntityForm
          key={`${modal.type}-${modal.record?._id || "new"}`}
          type={modal.type}
          record={modal.record}
          products={data.products}
          suppliers={data.suppliers}
          onClose={() => setModal(null)}
          onSave={onSave}
          saving={saving}
        />
      )}
      {toast && (
        <div className={`toast ${toast.negative ? "error" : ""}`} role="status">
          <span>
            {toast.negative ? (
              <CircleAlert size={18} />
            ) : (
              <CircleCheck size={18} />
            )}
          </span>
          {toast.msg}
          <button onClick={() => setToast(null)} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
