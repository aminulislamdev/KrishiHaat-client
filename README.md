# KrishiHaat Web

The Next.js frontend for KrishiHaat, a farm-to-home harvest pre-order marketplace in Bangladesh. It renders the public marketplace and the buyer, operator and admin dashboards, and it owns identity through BetterAuth.

The Express backend lives in `../api` and owns all domain data, prices, stock and payment verification.

## Features

- Public marketplace: home, harvest listing with URL-driven search/filter/sort/pagination, batch details and pre-order form, about page, custom 404.
- BetterAuth accounts: email/password registration and login, Google sign-in wiring, logout, session guards.
- JWT bridge: the server exchanges a BetterAuth session for the API token.
- Role-based dashboards for buyers, operators and admins.
- Operator My Batches as a fully clickable card grid (search, status filter, sorting, pagination, status actions and soft delete) plus a batch details page with the customer order list and inventory summary.
- Shared profile page with editing for every role.
- AI harvest assistant chat and an AI batch description writer.
- Stripe Checkout entry and the payment success, fail and cancel result pages.
- Sonner toasts, loading skeletons, empty and error states everywhere.

## Technology stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4, Base UI with shadcn-style primitives |
| Language | TypeScript |
| Auth | BetterAuth with the MongoDB adapter |
| Forms | react-hook-form |
| Data | Native `fetch` through a typed API layer |
| Charts | Recharts (admin overview) |
| Motion | Motion for React |
| Dates | date-fns |
| Icons | lucide-react |
| Toasts | sonner |

## Folder structure

```text
web/
├── app/
│   ├── (public)/            # pages with the marketing navbar/footer
│   │   ├── page.tsx         # home
│   │   ├── batches/         # list + [id] details
│   │   ├── about/
│   │   ├── ai-assistant/    # buyer AI chat
│   │   ├── login/ register/ forgot-password/ reset-password/
│   │   └── payment/         # success, fail, cancel
│   ├── dashboard/           # sidebar + topbar shell, role guarded
│   │   ├── user/ operator/ admin/ profile/
│   ├── api/auth/[...all]/   # BetterAuth handler
│   ├── api/token/           # session -> JWT bridge
│   ├── error.tsx not-found.tsx layout.tsx globals.css
├── components/
│   ├── ai/ auth/ batches/ dashboard/ home/ payment/ shared/ ui/
├── lib/
│   ├── api/                 # one typed client per backend area
│   ├── apiFetch.ts          # single fetch wrapper
│   ├── auth.ts auth-client.ts api-token.ts constants.ts
└── public/
```

## Installation and setup

```bash
cd web
npm install
# create web/.env (see below)
npm run dev
```

Open `http://localhost:3000`. The API must run separately, normally on `http://localhost:8000`.

## Environment variables

Only values the code reads are listed. Examples, not real credentials.

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Public | Express API base URL, for example `http://localhost:8000/api` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Public | This app's URL used by the auth client |
| `BETTER_AUTH_URL` | Server | Base URL and trusted origin for BetterAuth |
| `BETTER_AUTH_SECRET` | Server | BetterAuth signing secret |
| `JWT_SECRET` | Server | Signs the API JWT in `/api/token` (must match the API) |
| `MONGODB_URI` | Server | Database used by the BetterAuth adapter (never exposed) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Server | Google login (falls back to `Google_Cloud_ID` / `Google_Cloud_SECRET`) |

## Authentication flow

1. A visitor registers or logs in through BetterAuth (`/api/auth/[...all]`).
2. After login, `storeApiToken()` calls `GET /api/token`, which reads the BetterAuth session cookie and signs a 7-day HS256 JWT `{ email }` with `JWT_SECRET`. Google OAuth is a full-page redirect, so `components/auth/ApiTokenBootstrap.tsx` performs the same exchange when the app reloads, and the dashboard waits for the token before rendering.
3. The JWT is kept in `localStorage` (`krishihat_token`) and sent as `Authorization: Bearer ...` to the Express API.
4. The dashboard layout guards every `/dashboard/*` route with `authClient.useSession()`. Logged-out visitors go to `/login?redirect=...`; a role opening another role's area is redirected to its own dashboard. `/dashboard/profile` is shared.
5. Signing out clears the BetterAuth session and the stored JWT.

## Public pages and dashboard features

| Area | Pages |
|---|---|
| Public | `/` (hero, date-grouped open harvests, how it works, seasonal crops), `/batches` (search, category, district, sort, pagination), `/batches/[id]` (details + order form), `/about`, `/ai-assistant`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/payment/success`, `/payment/fail`, `/payment/cancel`, custom 404 |
| Buyer | `/dashboard/user` (stats), `/dashboard/user/orders`, `/dashboard/user/payments` |
| Operator | `/dashboard/operator` (stats), `/dashboard/operator/add-batch`, `/dashboard/operator/my-batches`, `/dashboard/operator/my-batches/[id]` (buyer list) |
| Admin | `/dashboard/admin` (stats + chart), `/dashboard/admin/crops`, `/dashboard/admin/users`, `/dashboard/admin/batches`, `/dashboard/admin/orders`, `/dashboard/admin/orders/[id]`, `/dashboard/admin/transactions` |
| Shared | `/dashboard/profile` |

## User roles and permissions

| Capability | User | Operator | Admin |
|---|---|---|---|
| Browse public pages | Yes | Yes | Yes |
| Place pre-orders and view own orders/payments | Yes | - | - |
| Use the AI harvest assistant | Yes | - | - |
| Create and manage own batches, write with AI | - | Yes (verified) | - |
| Manage crops, verify operators, see all data | - | - | Yes |
| Edit own profile | Yes | Yes | Yes |

Registration can create only buyers or operators. Admin accounts are provisioned outside the app.

## API integration

- `lib/apiFetch.ts` is the only place that calls the Express API. It adds the bearer token, builds query strings, skips empty params, disables GET caching and throws `ApiError(status, message)`.
- `lib/api/` has one typed module per area: `admin`, `ai`, `batches`, `crops`, `operator`, `orders`, `payments`, `users`.
- Components never call the API directly.

## AI feature integration

- `/ai-assistant`: chat UI (`components/ai/AiChat.tsx`) for buyers. It calls `POST /api/ai/harvest-assistant`, shows a thinking state, handles errors and refreshes an expired JWT once.
- Add Batch: `components/dashboard/AiDescriptionWriter.tsx` calls `POST /api/ai/batch-description` with the selected crop, district and quality keywords, then writes the draft into the description field.
- Non-buyers and visitors see an explanatory panel instead of the chat.

## Payment flow and result pages

1. The buyer submits the order form on a batch page. `POST /api/orders` reserves the kg (the available quantity decreases immediately), creates the order and a Stripe Checkout Session, then the browser is redirected to Stripe.
2. Stripe returns to `/payment/success?session_id=...`. That page calls `GET /api/payments/verify/:sessionId` and shows the real order state: confirmed, still pending, or sold out with `refund_pending`. A failed or expired payment releases the reservation exactly once.
3. `/payment/cancel` reads the `order_id` the API puts in `cancel_url`, loads that order through `GET /api/orders/:id` and shows its real state. `/payment/fail?order_id=...` does the same and is linked from failed orders.
4. The server's webhook confirms payments independently, so the success page is never trusted on its own.

The result pages are guarded for logged-in buyers. Operators and admins get a clear notice, visitors are sent to login.

## UI components and design system

- Palette tokens in `app/globals.css`: `#212121` ink, `#6D9886` leaf, `#D9CAB3` sand, `#F6F6F6` paper.
- Typography: Fraunces for headings, Geist for body text.
- `components/ui/` holds the shadcn/Base UI primitives (button, input, table, dialog, sidebar, skeleton, badge...).
- `components/shared/` holds app-level pieces: `Button`, `Input`, `Select`, `EmptyState`, `StatusBadge`, `BatchCard`, `ConfirmModal`, `Navbar`, `Footer`, `SkeletonCard`.
- Feature folders (`ai`, `auth`, `batches`, `dashboard`, `home`, `payment`) keep page-specific components modular.
- Layouts are responsive with Tailwind breakpoints; tables switch to cards on small screens.

## Development and production scripts

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `next dev` | Development server |
| `npm run build` | `next build` | Production build |
| `npm start` | `next start` | Serve the production build |
| `npm run lint` | `eslint` | Lint the project |
| `npm test` | `node --test lib/redirect.test.ts lib/batch-eligibility.test.ts` | Unit tests (Node test runner) |

## Deployment

Production: **https://krishihaat-c.vercel.app** (this app) with the API at **https://krishi-s.vercel.app**.

- Deploy on Vercel as a standard Next.js project.
- Set every environment variable in the Vercel dashboard. The local `web/.env` keeps localhost values for development; Vercel values replace them in production.
- BetterAuth trusts the deployed URL in code (`web/lib/auth.ts`), and localhost only outside production.
- The API's `CLIENT_URL` must be `https://krishihaat-c.vercel.app` so CORS and Stripe return URLs point here.
- Keep `MONGODB_URI`, `BETTER_AUTH_SECRET` and `JWT_SECRET` server-side only.

Vercel environment variables for the web project:

| Variable | Value / source |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://krishi-s.vercel.app/api` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | `https://krishihaat-c.vercel.app` |
| `BETTER_AUTH_URL` | `https://krishihaat-c.vercel.app` |
| `BETTER_AUTH_SECRET` | Secret, identical to the API project |
| `JWT_SECRET` | Secret, identical to the API project |
| `MONGODB_URI` | Atlas connection string (secret) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional, for Google login |

Google OAuth (if used) needs `https://krishihaat-c.vercel.app` as an authorized JavaScript origin and `https://krishihaat-c.vercel.app/api/auth/callback/google` as an authorized redirect URI. For local Google sign-in testing, also add `http://localhost:3000/api/auth/callback/google`. `BETTER_AUTH_URL` must be the web URL, never the API URL.

OAuth state and PKCE are kept in an encrypted, HttpOnly, `SameSite=Lax` cookie (`account.storeStateStrategy: "cookie"`), not in a one-time `verification` document. CSRF/state verification remains enabled and callbacks work across Vercel serverless instances without depending on a single-use database row. The auth origin is derived from the request host against an explicit allowlist (production host plus localhost in development), so cookies and Google's redirect URI always belong to the same origin.

## Known limitations

- Google login is wired and configured but has not been verified end to end with real OAuth credentials.
- Image upload goes through `POST /api/uploads/image` on the Express API, which holds the ImgBB key. During testing ImgBB rejected the configured key, so uploads fail until a valid key is set. Pasting an image URL works.
- Tests cover only the pure helpers (`redirect`, `batch-eligibility`); pages and auth flows are not covered yet. Run them with `npm test`.
- The API JWT is stored in `localStorage`, which is a normal tradeoff but exposed to XSS.
- External image hosts must be allowed in `next.config.ts` (`images.remotePatterns`).
- Admin demo credentials are not documented in the repo.
- Next.js development builds log an "instant navigation" diagnostic on dynamic dashboard routes. It does not affect rendering.
- Password reset emails need an email provider. In development the reset link is printed in the server console; in production the forgot-password page says the feature is unavailable instead of pretending an email was sent.
