# API contract and integration inventory

Base URL: `VITE_API_BASE_URL=http://localhost:8000/api`, with
`VITE_USE_MOCKS=false`. The backend reads its own environment; no secrets in Vite.
Production frontend defaults to mocks off. Existing public quote/FX/monthly
history adapters stay separate and are not training data.

All JSON inputs reject extra fields. All failures return `{code, traceId}` without
echoing input, SQL or configuration. Statuses: 401 no session, 403 authorization or
CSRF, 402 insufficient tokens, 404 missing **or not owned**, 409 conflict, 422
invalid input, 429 quota/rate limit, 503 data/model/provider unavailable.

Session: random opaque token, only SHA-256 stored server side, Argon2id password
hashes; HttpOnly, SameSite=Lax cookie, Secure mandatory on staging/production.
Host frontend and API on the same site (prefer one HTTPS host with `/api` proxy).
Cross-site cookies are deliberately not supported. GET `/auth/csrf` bootstraps an
anonymous CSRF cookie and returns `{csrfToken}`; send `X-CSRF-Token` on writes.
Server also validates exact Origin and binds authenticated CSRF to session.
No permissive CORS wildcard. Never trust forwarded IP headers from an unconfigured
proxy. Configure proxy trust and IP limits at the actual deployment boundary.

| Screen/adapter | Method/path under `/api` | Request/response | Server authority/status |
|---|---|---|---|
| Session bootstrap | GET `/auth/csrf` | `{csrfToken}` + cookies | Public; no CORS access outside allowlist |
| Register/login | POST `/auth/register`, `/auth/login` | `{email,password,name?}` → Account | Register always user/0 tokens; password ≥12 chars; persisted IP/account attempt limits |
| Account | GET/PATCH `/auth/me` | Account / `{name}` → Account | Session required; role/balance never accepted |
| Account | POST `/auth/change-password` | `{currentPassword,password}` → 204 | Revokes all sessions |
| Logout | POST `/auth/logout` | `{}` → 204 | Revokes server session |
| Catalog | GET `/models` | GoldModel[] | All inactive until validated artifact/calendar integration |
| Models chart/table | GET `/models/evaluation` | EvaluationRun[] | Empty until approved evaluation snapshot; same run ID for both |
| Store history | GET `/gold/history` | GoldRecord[] | 503 until licensed verified daily XAU/USD snapshot; no monthly/COMEX fallback |
| Forecast | POST `/predict` | `{modelIds,horizon,series,requested_horizon?}` → Prediction | Server cost, ownership, guest quota, unique Idempotency-Key; production runner currently 503 |
| Recovery | GET `/predict/status/:key` | `{status:completed,result}` or `{status:not_found}` | Owner scoped; not_found can retry **same key/body**; synchronous inference, no durable queue yet |
| Forecast history | GET `/predictions`, `/predictions/:id` | Prediction[] / Prediction | Owner only |
| Wallet | GET `/billing/capabilities` | `{realPayments:false,localSimulator:boolean}` | No real provider integration |
| Wallet | POST `/billing/orders` | `{amount,method}` → Order | Auth, Idempotency-Key; 503 by default; optional local simulator only |
| Wallet/order | GET `/billing/orders`, `/billing/orders/:id` | Order[] / Order | Owner only |
| Wallet | GET `/billing/transactions` | Transaction[] | Owner only |
| Local simulator | POST `/billing/sandbox-notification` | Signed SandboxEvent | HMAC-SHA256 of exact body, 5-minute timestamp, merchant/provider/order/amount/status checks; no session/CSRF; this is **not MoMo/bank sandbox** |
| Admin | GET `/admin/users`, `/admin/audit`, `/admin/predictions`, `/admin/topups` | Lists (first 100) | Server admin only; frontend wired below |
| Admin | PATCH `/admin/users/:id` | `{name?,email?,role?,locked?}` → Account | Cannot disable self/last active admin; revoke target sessions on lock/role change; audit |
| Admin tokens | POST `/admin/users/:id/tokens` | `{delta,reason}` → `{transactionId,account}` | Server admin, Idempotency-Key; atomic/nonnegative balance, ledger + audit |
| Admin data/models | No mutation endpoint | — | Immutable dataset pipeline; publishing models and data editing intentionally blocked |
| Health | GET `/health` | DB reachability + readiness flags | Readiness flags currently false |

SQLite is local/test only. MySQL uses READ COMMITTED and row locks; mutations
commit result, debit, idempotency, quota and audit together. Inference occurs
outside that transaction; a crash before commit leaves no charge. Duplicate
computation can occur but duplicate successful charge cannot. MySQL behavior is
not claimed verified until tests run on an actual MySQL service. A production
worker/reservation queue and recovery across process crashes remain release work.

Guest owner keys use a random cookie; daily quota also uses server-observed IP
and Asia/Ho_Chi_Minh day. NAT users share a quota; this cannot establish a unique
human identity. Deployment must evaluate proxy/NAT behavior and abuse protection.

Admin creation requires the server operator's interactive CLI. No default password
or automatic account promotion. Account deletion and creation through the Admin
UI remain unavailable; use registration and audited locking to preserve ledgers.
