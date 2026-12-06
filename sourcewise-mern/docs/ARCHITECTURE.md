# SourceWise architecture

```text
                    Browser / React + Vite
               ┌───────────────────────────┐
               │ Overview / Product records│
               │ Suppliers / Quotations    │
               │ Cost comparison / Export  │
               └─────────────┬─────────────┘
                             │ HTTP / JSON + Bearer auth
                             ▼
                  Express API / Node.js
               ┌───────────────────────────┐
               │ Auth & validation         │
               │ CRUD resources            │
               │ Quote comparison          │
               │ XLSX / CSV report         │
               │ Optional AI analysis      │
               └─────────────┬─────────────┘
                             │ Mongoose
                             ▼
                         MongoDB
              Products / Suppliers / Quotes

         Optional AI: backend → OpenAI Responses API
         (only when OPENAI_API_KEY is configured)
```

## Database relations

- `Product 1 ──── N Quote`
- `Supplier 1 ── N Quote`
- Each `Quote` belongs to one `Product` and one `Supplier`.
- `Admin` credentials support one-user administration.
- Referenced products and suppliers cannot be deleted while quotes refer to them.

## Comparison algorithm

1. Calculate landed cost using required quantity and explicit cost inputs.
2. Check `fit = Meets requirements`, `stock != Out of stock`, and `minimumOrder <= quantity` for eligibility.
3. Score eligible quotes using 60% cost (relative to cheapest eligible), 25% lead time and 15% warranty; missing lead time contributes 0.
4. Recommend only offers with `Manually checked`, `In stock` and known lead time; the user is still responsible for validating cost, terms and availability.
5. The model is a demonstration scoring heuristic; financial, logistical and procurement compliance conditions can require more complex rules.

## Workflow states

`Researching → Comparing → Ready for review → Archived` (manually selected; no automated approval workflow in the MVP).

## Security notes

- No default user/password. Startup requires a deliberate email, strong password and long JWT secret in `.env`.
- Passwords hashed with bcrypt, token expires after 8 hours, login attempts rate limited, Helmet active, request JSON capped at 200KB.
- `client/.env` is for nonsecret API URL only. Never put `OPENAI_API_KEY` in client code.
- Production needs HTTPS, stronger token/session storage, multi-user roles, auditing, backups and additional test coverage.
