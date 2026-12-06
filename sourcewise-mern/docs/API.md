# API reference (all routes except login and health require Bearer token)

Base URL `http://localhost:5000/api`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/health` | API & MongoDB status |
| POST | `/auth/login` | `{email,password}` → `{token,email}` |
| GET | `/summary` | Counts of products, suppliers, quotes, checked quotes |
| GET / POST | `/products` | List / create products |
| GET / PATCH / DELETE | `/products/:id` | Read / update / delete product |
| GET / POST | `/suppliers` | List / create suppliers |
| GET / PATCH / DELETE | `/suppliers/:id` | Read / update / delete supplier |
| GET / POST | `/quotes` | List / create quotations |
| GET / PATCH / DELETE | `/quotes/:id` | Read / update / delete quotation |
| GET | `/comparison/:id` | Detailed rows, landed cost, eligibility, score |
| GET | `/reports/:id/xlsx` | Styled Excel comparison file |
| GET | `/reports/:id/csv` | UTF-8 CSV comparison file |
| POST | `/analysis/:id` | Rule-based summary, or optional AI-assisted summary |

### Sample product

```json
{"name":"14-inch Business Laptop","category":"IT equipment","quantity":10,"budget":9000,"requirements":"16 GB RAM, 512 GB SSD, minimum 12 months warranty"}
```

### Sample quote structure (replace IDs with actual database IDs)

```json
{
  "product":"PRODUCT_OBJECT_ID",
  "supplier":"SUPPLIER_OBJECT_ID",
  "unitPrice":750,
  "shipping":200,
  "tax":80,
  "otherCosts":0,
  "leadDays":14,
  "warrantyMonths":12,
  "minimumOrder":1,
  "stock":"Unknown",
  "fit":"Unknown",
  "verification":"Unverified",
  "sourceType":"Public listing",
  "sourceUrl":"https://example.com/actual-original-product-listing",
  "notes":"Placeholder fields — not a real verified offer"
}
```

`verification: "Manually checked"` requires a nonempty `verificationNotes` field. **Checking the box does not itself verify external claims.**

Products and suppliers with quotes must have related quotes deleted before deletion.
