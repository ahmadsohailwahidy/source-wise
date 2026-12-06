# SourceWise — E-Commerce Product Sourcing & Price Comparison

**MERN Stack | Full-stack educational procurement research workspace**

[راهنمای نصب به زبان فارسی دری](docs/SETUP_DARI.md) · [API Reference](docs/API.md) · [Project / CV description](docs/PROJECT_FOR_CV.md)

SourceWise is a real database-backed, full-stack application for comparing supplier quotes and producing procurement research reports. It **does not claim to find live prices or automatically verify suppliers**. Users enter sources, dates and price evidence themselves.

## Features

- Admin sign-in (password hashed with bcrypt and session tokens expire after 8 hours)
- Product requirements and research pipeline — create, edit, browse, delete
- Supplier directory — contact details, website, notes
- Supplier quotes — price, shipping, tax, other costs, minimum order, availability, lead time, warranty, fit, original URL, observed date, manual verification and notes
- Transparent cost calculation: **landed cost = (unit price × quantity) + shipping + tax + other costs**; all USD
- Filter quotations based on specification fit, minimum order and stock status
- Explainable illustrative scoring: 60% landed cost, 25% delivery lead time, 15% warranty
- **No recommendation without user-confirmed specification fit, an in-stock record, a known lead time and manually checked source.** The user must re-verify before placing orders.
- Download formatted `.xlsx` Excel comparison and `.csv` report
- Optional OpenAI-assisted write-up using summarized quote data; when not configured, a rule-based explanation is still provided
- Responsive React dashboard, record editing, search and comparison charts
- Explicitly fictional demo seed data, no fabricated "real supplier" prices
- Pure algorithm unit tests

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 6, CSS, Lucide icons |
| API | Node.js, Express 4 |
| Database | MongoDB (Mongoose 8) |
| Export | ExcelJS, CSV |
| Auth | JWT + bcryptjs + express-rate-limit |
| Optional AI | OpenAI Responses API via server-side HTTPS request |

## Quick start

Requirements: **Node.js 20.19+** (Node 22 LTS recommended), npm, MongoDB 7 running locally or a secure Atlas connection.

```bash
# 1. From the project root
cp server/.env.example server/.env
cp client/.env.example client/.env

# 2. Configure server/.env with REAL ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET.
# Generate a random secret using:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. Start MongoDB (Docker optional)
docker compose up -d mongodb

# 4. Install dependencies (internet needed for npm install)
npm run install:all

# 5. Start API and frontend
npm run dev
```

- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/health
- Log in with your configured `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- If running MongoDB without Docker, start your local MongoDB service instead of `docker compose`.
- If using Atlas, set `MONGODB_URI=mongodb+srv://...` and keep access controls enabled.

### Optional demo records

After configuring MongoDB and installing the backend dependencies:

```bash
npm --prefix server run seed:demo
```

**ALL demo supplier records and prices are fictional.** Delete them before real procurement work.

### Run tests and build

```bash
npm test
npm run build
```

## Workflow

1. **Add Product**: define desired item, specs, quantity and estimated budget.
2. **Add Suppliers**: collect official websites or reputable contact information.
3. **Gather evidence**: request a supplier quotation or find a public listing; do not assume a public listing is a binding quote.
4. **Add Quotations**: save URL, date, unit price, shipping, duties, stock, lead time and warranty. Mark fit *Meets requirements* only when your review supports that claim.
5. **Manually verify**: inspect the source and record how you checked the details. Mark verified only after checking; verification is **not independently performed by this application**.
6. **Compare & reports**: select a product, assess landed totals, eligibility and scores, export Excel / CSV.
7. **Optional AI**: configure an API key and click *Analyze quotes*. AI can explain the entered table; it cannot confirm live prices or source authenticity.

## Important boundaries

- Prices in this application are **user-entered**, not live. It has no supplier price-feed integration, automated web scraping, supplier contact/sending emails, automatic purchase orders, payment collection, or logistics carrier API.
- USD only; no FX conversion. Shipping/tax are **entered totals**, not computed tax rates. Actual costs can differ due to freight, customs, insurance, fees, terms, or changes in supplier offers.
- Lead-time and score model is an educational heuristic, not an optimizer, legal/compliance analysis, or authority to award a contract.
- Do not include confidential procurement data when enabling third-party AI; summarized quote details (including supplier **names**) are transmitted to the configured AI provider. No API key is exposed to the browser.
- Authentication provided is a **single-admin MVP**, not a multi-tenant production-grade identity or access control solution. Production deployments should add HTTPS, audit logs, backups, secure secrets management, per-user roles, monitoring, privacy review and threat modeling.
- `JWT` is stored in browser `sessionStorage`; do not use this setup for sensitive production data without a stronger session/security design.

## Folder layout

```text
sourcewise-mern/
  client/
    src/App.jsx             # Pages, tables, comparisons and dashboard
    src/components/EntityForm.jsx
    src/lib/api.js
    src/style.css
  server/
    src/index.js            # Express app and security middleware
    src/models/index.js     # MongoDB schemas
    src/routes/api.js       # CRUD, comparison, export and AI endpoints
    src/lib/comparison.js   # Pure scoring and cost model
    src/lib/report.js       # XLSX and CSV builders
    src/lib/auth.js         # Authentication
    src/seed.js             # Fictional demo data
    test/comparison.test.js # Pure algorithm tests
  docs/
  docker-compose.yml
```
