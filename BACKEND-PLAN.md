# Star Magic Healing — Backend Plan

> Companion to `PLAN.md` / `MOBILE-PLAN.md`. The mobile app is **already backend-ready**;
> this plan describes the server that makes `EXPO_PUBLIC_API_MODE=live` light up with zero
> app rewrite.

---

## ⚠️ Update 2026-06-22 — a production backend already exists

Analysis of the **old shipped app** (`/Volumes/Development/upworks/SMH-App`, Flutter
"breathpacer" v5.15.1) shows SMH already runs a live backend: a **Laravel REST API**
(`api.starmagichealing.org/api/`, Bearer no-refresh) fronting **WordPress + WooCommerce**
(commerce, subscriptions, Tutor LMS courses, content), with **Firebase** (FCM, Firestore for
streak/vaults/history, Remote Config), **Stripe + RevenueCat** (GBP), and media on **Vimeo +
Bunny.net CDN**. Its ~24 endpoints (`login`, `get-home`, `get-blogs`, `get-playlist-meditations`,
`woo-api/.../subscriptions`, …) use **different shapes** than this app's clean mock contract, and
several new-app areas have **no old backend at all** (Magic Coins, community/social, **The Seer
AI**, habits, nutrition, structured challenges, active leaderboard).

**Therefore the greenfield-Supabase design below is one option, not the default.** The real
decision is **reuse/wrap the existing backend vs rebuild vs hybrid gateway** — pending answers on
(a) do we control the Laravel + WordPress source, (b) keep vs replace WordPress, (c) GBP→USD.
Regardless of that choice, the **net-new features still need a new backend** (this doc's §6 coins,
§7 Seer, plus community/habits/nutrition), and the **mock-as-contract + `packages/contracts`
discipline (§1, §4) still holds** — an adapter just maps old responses into the app's DTOs.
See memory `smh-old-backend` for the full old-API inventory.

---

## 0. TL;DR

The app was built mock-first behind a clean data layer. Switching to a real backend is a
**config flip**, not a rewrite:

```
EXPO_PUBLIC_API_MODE=live
EXPO_PUBLIC_API_URL=https://api.starmagic.dev/api/v1
```

In mock mode a custom axios adapter answers 62 endpoints from in-app fixtures. In live mode
that adapter is simply not attached, so the same `httpClient` (real axios, already injects
`Authorization: Bearer <token>`, already normalizes errors) hits the network. **The backend's
job is to answer those exact 62 endpoints with the exact JSON the app's Zod DTOs expect.**

**Decisions baked into this plan** (recommended defaults; alternatives noted inline):

| Area | Decision | Why |
|---|---|---|
| Platform | **Supabase** (managed Postgres + Auth + Storage + Realtime) | Auth, storage, refresh-rotation, RLS for free — biggest time-savers for a solo dev |
| API service | **Fastify + Zod** in `apps/api` (TS, Node 20) | Custom business logic (coins ledger, Seer streaming, payment webhooks) that can't live in the client or raw PostgREST; reuses the app's Zod DTOs |
| DB access | **Prisma** against Supabase Postgres | Migrations + types; Drizzle/Kysely is the lighter alternative |
| AI (The Seer) | **Claude (Anthropic) over WebSocket** | Reuses the app's existing `RealtimeGateway` abstraction; server holds the API key and is the coins source-of-truth |
| Payments | **IAP (RevenueCat) for digital goods + Stripe for real services** | Apple/Google *require* IAP for the Infinity subscription & Magic Coins; Stripe is allowed for physical commerce + event bookings |
| Hosting | Supabase (managed) + Fastify on **Fly.io** | Fly handles WebSockets + regions simply; Railway/Render are equivalent fallbacks |

---

## 1. Guiding principle — the mock IS the spec

Every datasource validates the raw response with Zod before returning it:

```ts
// src/features/auth/data/datasources/auth.remote.ts
const res = await httpClient.post('/auth/login', { email, password });
return SessionDtoSchema.parse(res.data);   // ← throws if the shape is wrong
```

Consequences that are **hard contract**, not preference:

1. **Responses are bare, snake_case entities** — `{ access_token, refresh_token, user: { id, name, email, avatar_url, membership } }`, not `{ data: {...} }`. No global envelope.
2. **Action endpoints return `{ "ok": true }`** (forgot-password, verify-otp, toggle, etc.).
3. **Errors return `{ "message": "..." }`** with HTTP status. The client maps status→kind: `401/403→auth`, `404→notFound`, `422→validation`, `5xx→server`, no-response→`network`.
4. **`membership` is `'free' | 'infinity'`**; enums must match exactly.
5. The single source of truth for shapes is `apps/mobile/src/features/*/data/dto/*.dto.ts`. **Do not invent fields.** We will lift those Zod schemas into a shared package (§4) so the server validates against the *same* objects.

> Anti-goal: a "nicer" REST design that breaks parity. Parity first; evolve the contract
> deliberately (and in lockstep with the app DTOs) afterwards.

---

## 2. Architecture

```
┌─────────────────────────┐         HTTPS (Bearer JWT)          ┌──────────────────────────┐
│  Expo app (apps/mobile)  │ ──────────────────────────────────▶│  apps/api  (Fastify + Zod) │
│  httpClient (axios)      │ ◀── JSON (snake_case DTOs) ─────────│  - REST: 62 endpoints      │
│  RealtimeGateway (WS)    │ ◀═══ WebSocket: ai:token / ai:done ═│  - WS gateway (Seer + feed)│
└─────────────────────────┘                                     │  - webhooks (RC / Stripe)  │
                                                                 └──────────┬───────────────┘
                                                                            │ service role
                                          ┌─────────────────────────────────┼───────────────┐
                                          ▼                 ▼                ▼               ▼
                                    Supabase           Supabase         Supabase        Anthropic
                                    Postgres (RLS)     Auth (GoTrue)    Storage         (Claude)
                                                                        (audio/video/img)
                                                       + RevenueCat (IAP) + Stripe (cards)
```

- The app talks to **one origin** (`apps/api`). The service is the only thing holding the
  Supabase service-role key, the Anthropic key, and the Stripe/RevenueCat secrets.
- **Auth**: `apps/api` `/auth/*` proxies Supabase Auth (GoTrue) and reshapes its response into
  `SessionDto`. We get bcrypt, OTP, refresh-token rotation, and password reset for free while
  keeping the app's exact contract.
- **Realtime**: Fastify WebSocket server implements the app's `RealtimeGateway` interface
  (`connect/disconnect/on/send`). It carries `ai:*` (Seer streaming) and `community:*` events.

**Alternative if avoiding Supabase lock-in:** self-host Postgres + roll JWT auth (argon2 +
sessions table) + S3-compatible storage (Cloudflare R2) + own WS. Same Fastify service, ~2–3
extra weeks of auth/storage/ops plumbing. Everything else in this plan is identical.

---

## 3. Tech stack

| Concern | Choice | Notes |
|---|---|---|
| Language | TypeScript (Node 20) | Shares Zod DTOs with the app |
| HTTP framework | Fastify 5 + `fastify-type-provider-zod` | Zod request/response validation at the edge |
| ORM | Prisma | `prisma migrate`; generated types |
| DB | Postgres (Supabase) | Relational fits leaderboards / ledgers / threads |
| Auth | Supabase Auth (GoTrue), proxied | access + refresh JWT, OTP, reset |
| Storage | Supabase Storage | buckets + signed URLs; CDN in front |
| Realtime | `@fastify/websocket` | implements `RealtimeGateway` |
| AI | `@anthropic-ai/sdk` (streaming) | server relays tokens over WS |
| IAP | RevenueCat | Infinity sub + coin packs, cross-store, server webhooks |
| Cards | Stripe | event bookings + physical commerce + service fee |
| Validation | Zod (shared `packages/contracts`) | one source of truth |
| Spec | `@asteasolutions/zod-to-openapi` | generate OpenAPI from the shared schemas |
| Tests | Vitest + Supertest; contract tests reuse app DTOs | parity guarantee |
| Deploy | Fly.io (api) + Supabase (managed) | WS-friendly, regioned |
| CI | GitHub Actions → turbo build/test → fly deploy | |

---

## 4. Monorepo layout (pnpm + turbo)

Add two workspaces (root already globs `apps/*` and `packages/*`):

```
smh/
  apps/
    mobile/                 # unchanged
    api/                    # NEW — Fastify service
      src/
        modules/<feature>/  # route + service + repo per feature (mirrors app features)
        platform/           # supabase client, anthropic, stripe, revenuecat, ws
        plugins/            # auth guard, error handler, rate-limit, zod
        app.ts  server.ts
      prisma/schema.prisma
  packages/
    shared/                 # existing (Result, etc.)
    ui/                     # existing
    contracts/              # NEW — shared Zod DTOs + OpenAPI
```

**`packages/contracts` is the keystone.** Move the app's `*.dto.ts` Zod schemas here (or
re-export them). Then:

- `apps/mobile` imports request/response schemas from `@starmagic/contracts` (datasources keep
  calling `.parse()` — now against the shared schema).
- `apps/api` uses the *same* schemas as Fastify route `response`/`body` schemas.
- If a shape ever drifts, **typecheck/CI fails on both sides** — parity is enforced by the
  compiler, not vigilance.

---

## 5. Data model (Postgres)

Grouped by domain; PK `id uuid default gen_random_uuid()`, `created_at`/`updated_at` on all.
Columns are illustrative skeletons, snake_case to match DTOs.

**Identity & profile**
- `users` (mirrors Supabase `auth.users`): `name, avatar_url, membership('free'|'infinity'), phone`
- `profiles_stats`: `user_id, streak, sessions, minutes, coins` (coins is a *cached* projection of the ledger, §6)
- `notifications`: `user_id, kind, title, body, read, created_at`
- `onboarding_answers`: `user_id, goals[], practices[], experience, guidance_style, guide_id`

**Content (mostly read-only, seeded/CMS)**
- `categories`, `library_items` (sound baths/meditations): `category_id, title, subtitle, artwork_url, audio_url, duration_sec, is_premium`
- `tracks` (player), `playlists` + `playlist_items`, `vault_items(user_id, item_id)`
- `courses` → `modules` → `lessons` (`video_url, duration, order`), `lesson_progress(user_id, lesson_id, completed_at)`
- `breath_presets` (`pattern jsonb`), `breath_sessions(user_id, preset_id, duration, completed_at)`
- `wellness_items(kind: 'exercise'|'yoga')`
- `blog_posts(title, excerpt, body, cover_url, featured, published_at)`
- `support_faq`, `legal_docs(kind: 'terms'|'privacy', body)`
- `plans` (Free vs Infinity feature matrix), `onboarding_config`, `guides`

**Engagement & gamification**
- `habits(user_id, title, icon)` + `habit_logs(habit_id, date)` → derive streak/done_today/weekly dots
- `challenges` + `challenge_days` + `challenge_progress(user_id, challenge_id, day, completed_at)`
- `leaderboard_entries(user_id, points)` (rank + `is_me` computed per request)
- `nutrition_days(user_id, date, protein, carbs, fat)` + `meals(day_id, name, calories, ...)`
- **`coin_ledger`** (see §6) + `coin_earn_rules`

**Community**
- `stories(user_id, media_url, expires_at)`
- `posts(user_id, body, media_url, likes_count, comments_count, created_at)`
- `post_likes(post_id, user_id)` (unique) · `comments(post_id, user_id, body)` · `reports(post_id, user_id, reason)`

**Commerce & payments**
- `products`, `cart_items(user_id, product_id, qty)`, `orders(user_id, status, subtotal, service_fee, total)` + `order_items`
- `events(type, title, price, fee_breakdown jsonb)`, `event_bookings(user_id, event_id, ...)`, `workshops`
- `payment_methods(user_id, brand, last4, exp)` (Stripe payment-method refs — **never raw PAN**)
- `subscriptions(user_id, store, product_id, status, renews_at, rc_entitlement)`
- `iap_events` / `stripe_events` (webhook idempotency log)

> "2h ago" relative timestamps are computed **client-side** from `created_at` (ISO 8601). The
> server always returns absolute ISO timestamps.

---

## 6. Coins / rewards economy (server-authoritative)

Today the app decrements coins locally (`coins: s.coins - 1`). That must become the *server's*
truth, or balances drift / are exploitable.

- **`coin_ledger`** is append-only: `(id, user_id, delta, reason, ref_id, balance_after, created_at)`.
  `reason ∈ {seer_message, day_complete, challenge_reward, purchase, refund, ...}`.
- Balance = last `balance_after` (also cached on `profiles_stats.coins` for cheap reads).
- **Every mutation is a single DB transaction** that checks balance, inserts a ledger row, and
  updates the cache — atomic, no race.
- **Idempotency**: spends carry a client `Idempotency-Key`; earns key on `(reason, ref_id)`
  (e.g. `day_complete:challengeId:day` can only credit once).
- Endpoints `/coins/wallet|history|earn-rules|day-complete` read from the ledger. The Seer debit
  (§7) and `/challenges/.../complete` write to it.

---

## 7. The Seer (AI) — streaming over WebSocket

**Current**: `ai.store.ts` news up `MockAiDataSource` directly (not in DI); `sendMessage(prompt,
{onToken,onDone}) → cancelFn`; coins decremented in the store.

**Why WebSocket, not fetch-SSE**: React Native's `fetch` does **not** expose streaming response
bodies, so true token streaming needs either `react-native-sse` (EventSource polyfill) or a
WebSocket. The app **already has** a `RealtimeGateway` abstraction whose mock streams via
`emit('ai:token')` — so a WS gateway is the lowest-friction live path and reuses the exact
shape.

**Server flow** (`apps/api`):
1. Client connects WS (JWT in the connection params); subscribes to `ai:token`/`ai:done`/`ai:error`.
2. Client `send('ai:message', { conversationId, text })`.
3. Server **reserves 1 coin** in a ledger transaction (reject with `ai:error` `insufficient_coins` if 0).
4. Server opens `anthropic.messages.stream(...)`, relays each chunk as `ai:token`, persists the
   full reply, emits `ai:done` with the **authoritative new coin balance**; refunds on upstream error.
5. Conversations + messages persisted (`conversations`, `ai_messages`) for history.

**App changes (small, additive):**
- Add `WsRealtimeGateway implements RealtimeGateway` (swap the `new MockRealtimeGateway()` in
  `container.ts` based on `env.isMock`).
- Add `LiveAiDataSource implements AiRepository` that drives the gateway and calls
  `onToken/onDone`; move the Seer into DI so it's env-switchable.
- `ai.store` reconciles `coins` from the server's `ai:done` payload instead of trusting the local
  `-1`.

**Alternative**: keep it HTTP with `react-native-sse` against `POST /ai/seer/messages` (SSE).
Works, but adds a dependency and doesn't reuse the gateway. WS recommended.

---

## 8. Auth

- `POST /auth/register|login` → proxy Supabase Auth, reshape to `SessionDto`
  `{ access_token, refresh_token, user }`. `user.membership` from `users` table.
- `POST /auth/forgot-password|verify-otp|resend-otp` → Supabase OTP/reset; return `{ ok: true }`.
- The app **already stores `refresh_token`** (`secure.ts`: `sm.access` + `sm.refresh`) but has
  **no refresh interceptor yet**. Add `POST /auth/refresh` server-side and a small axios
  response-interceptor on the client: on `401`, exchange the refresh token once, retry, else
  clear + route to login. (Tiny, isolated app change.)
- All non-auth routes require a valid access JWT (Fastify `preHandler` guard). RLS in Postgres is
  the second line of defense.

---

## 9. Media & storage

Mock URLs (`picsum.photos`, `i.pravatar.cc`, `SoundHelix`, GCS sample videos) are placeholders.
Replace with **Supabase Storage** buckets, fronted by a CDN:

- `avatars/` (user upload; `PUT /me` avatar) · `audio/` (sound baths, meditations) ·
  `video/` (course lessons) · `images/` (covers, blog, stories).
- Serve via **signed URLs** for premium/Infinity-gated content (short TTL), public CDN URLs for
  free assets. DTOs already carry `*_url` fields — just point them at real objects.
- Course video: HLS for adaptive streaming on lessons longer than a few minutes.

---

## 10. Cross-cutting concerns

- **Validation**: Zod at the edge (shared schemas). Body/params validated → `422 { message }` on
  failure (maps to the app's `validation` kind).
- **Pagination**: the mocks return *full arrays*; the app DTOs expect arrays. To stay
  parity-safe, ship arrays first, then introduce **cursor pagination** as a *coordinated* DTO
  change (feed, community, history, leaderboard, orders) — app + contracts together. Do not add
  it silently; it's a contract change.
- **Rate limiting** (`@fastify/rate-limit`): strict on `/auth/*`, `/ai/*` (also coin-gated),
  `/community/posts/:id/report`.
- **Idempotency**: `Idempotency-Key` on coin spends, orders, bookings, and webhook handlers.
- **Authorization**: ownership checks everywhere a user mutates (edit own profile only; one like
  per post; only author deletes own comment). RLS policies + service-layer guards.
- **Observability**: structured logs (pino, built into Fastify), Sentry, request IDs.
- **Time/i18n**: ISO 8601 out; `en` locale exists in-app; keep server responses locale-agnostic.

---

## 11. Environments & deploy

| Env | Supabase | api (Fly) | App points via |
|---|---|---|---|
| dev | local or dev project | `localhost:3000` | `.env` → `EXPO_PUBLIC_API_URL` |
| staging | staging project | `staging-api.fly.dev` | EAS profile `preview` |
| prod | prod project | `api.starmagic.dev` | EAS profile `production` |

- Per-build `EXPO_PUBLIC_API_MODE`/`EXPO_PUBLIC_API_URL` via EAS build profiles.
- `prisma migrate deploy` in the release step. Seed scripts for content tables.
- Secrets (Supabase service role, Anthropic, Stripe, RevenueCat) only in `apps/api` env — never
  shipped to the app.

---

## 12. Mock → live switch & parity guarantee

1. Keep mock mode forever for offline dev, demos, and tests (do not delete `src/mocks`).
2. **Contract tests**: in `apps/api`, after each endpoint, assert the live response
   `.parse()`s against the **same** `@starmagic/contracts` schema the app uses. Green = the app
   cannot break on that endpoint. This is the safety net that makes the flip trustworthy.
3. Roll out feature-by-feature: a feature can point live while the rest stay mock (the adapter is
   per-request; we can also gate by path during migration).

---

## 13. Phased roadmap

Each phase is shippable and independently verifiable (contract tests green for its endpoints).

| Phase | Scope | Endpoints | Done when |
|---|---|---|---|
| **B0 — Scaffold** | `apps/api` (Fastify+Zod), `packages/contracts` (lift DTOs), Supabase projects, Prisma schema + first migration, CI, deploy skeleton, auth guard, error handler | health | App in `live` mode reaches the server; contracts shared & typechecking on both sides |
| **B1 — Auth & profile** | Supabase Auth proxy, refresh flow (+ client interceptor), profile CRUD, notifications | `/auth/*`, `/me`, `/me/change-password`, `DELETE /me`, `/notifications` | Real login → token → authed `/me` round-trips |
| **B2 — Content (read)** | Seed + serve home, library, player, playlists/vault, courses/lessons, blog, support, subscription plans, onboarding | `/home/feed`, `/categories`, `/content[/:id]`, `/meditations`, `/tracks/:id`, `/playlists[/:id]`, `/vault`, `/courses[/:id]`, `/lessons/:id[/complete]`, `/blog[/:id]`, `/support/faq`, `/support/legal/:kind`, `/plans`, `/onboarding/config`, `/guides`, `POST /onboarding` | Browsing works end-to-end on real data + media in Storage |
| **B3 — Engagement** | Habits, challenges, breath, nutrition, wellness, leaderboard, **coin ledger** + rewards | `/habits*`, `/challenges/active*`, `/breath/presets*`, `/breath/sessions`, `/nutrition/today`, `/nutrition/meals`, `/wellness/*`, `/leaderboard`, `/coins/*` | Streaks/points/coins persist and are server-authoritative |
| **B4 — Community + realtime** | Stories, feed, threads, like/comment/report; WS gateway live | `/community/stories`, `/community/feed`, `/community/posts/:id[/like\|/comments\|/report]` | Posting/likes persist; `WsRealtimeGateway` wired |
| **B5 — The Seer** | Anthropic streaming over WS, conversation persistence, coin debit/refund, `LiveAiDataSource` + DI swap | WS `ai:*` | Real Claude replies stream token-by-token; coins debit server-side |
| **B6 — Payments & commerce** | RevenueCat (Infinity + coin packs) + webhooks → entitlements/coins; Stripe for cart/orders + event bookings + service fee; payment methods | `/cart`, `/orders` (GET+checkout), `/events[/:id][/book]`, `/workshops`, `/payment-methods` (GET+add), `/subscription/manage` | Purchases grant entitlements/coins via verified webhooks |
| **B7 — Hardening** | Pagination (coordinated DTO bump), rate limits, Sentry/metrics, load test, full contract-test sweep, prod cutover | — | All 62 endpoints live + contract-green; staged prod rollout |

Rough solo-dev sizing: B0 ~1wk · B1 ~1wk · B2 ~1.5wk · B3 ~1.5wk · B4 ~1wk · B5 ~1wk · B6 ~2wk
· B7 ~1wk → **~10 weeks** to full parity (content seeding/CMS is the swing factor).

---

## 14. Appendix — endpoint inventory (frozen by `src/mocks/routes/*.routes.ts`)

Auth scope: 🔓 public · 🔒 requires JWT.

| Feature | Method · Path | Scope |
|---|---|---|
| Auth | `POST /auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/verify-otp`, `/auth/resend-otp` | 🔓 |
| Profile | `GET /me`, `PUT /me`, `DELETE /me`, `POST /me/change-password`, `GET /notifications` | 🔒 |
| Home | `GET /home/feed` | 🔒 |
| Onboarding | `GET /onboarding/config`, `GET /guides`, `POST /onboarding` | 🔒 |
| Subscription | `GET /plans` | 🔒 |
| Library | `GET /categories`, `GET /content?category=`, `GET /content/:id`, `GET /meditations` | 🔒 |
| Player | `GET /tracks/:id` | 🔒 |
| Playlist | `GET /playlists`, `GET /playlists/:id`, `GET /vault` | 🔒 |
| Breath | `GET /breath/presets`, `GET /breath/presets/:id`, `POST /breath/sessions` | 🔒 |
| Habits | `GET /habits`, `GET /habits/:id`, `POST /habits/:id/toggle` | 🔒 |
| Challenges | `GET /challenges/active`, `GET /challenges/active/days/:day`, `POST /challenges/active/days/:day/complete` | 🔒 |
| Leaderboard | `GET /leaderboard` | 🔒 |
| Nutrition | `GET /nutrition/today`, `POST /nutrition/meals` | 🔒 |
| Wellness | `GET /wellness/exercises`, `GET /wellness/yoga` | 🔒 |
| Community | `GET /community/stories`, `GET /community/feed`, `GET /community/posts/:id`, `POST /community/posts/:id/like`, `POST /community/posts/:id/comments`, `POST /community/posts/:id/report` | 🔒 |
| Events | `GET /events?type=`, `GET /events/:id`, `POST /events/:id/book`, `GET /workshops` | 🔒 |
| Blog | `GET /blog`, `GET /blog/:id` | 🔒 |
| Commerce | `GET /cart`, `GET /orders`, `POST /orders` (checkout) | 🔒 |
| Support | `GET /support/faq`, `GET /support/legal/:kind` | 🔒/🔓 |
| Payments | `GET /payment-methods`, `POST /payment-methods`, `GET /subscription/manage` | 🔒 |
| Rewards | `GET /coins/wallet`, `GET /coins/history`, `GET /coins/earn-rules`, `GET /coins/day-complete` | 🔒 |
| Courses | `GET /courses`, `GET /courses/:id`, `GET /lessons/:id`, `POST /lessons/:id/complete` | 🔒 |
| The Seer | WS `ai:message` → `ai:token`/`ai:done`/`ai:error` (not REST) | 🔒 |

> Exact response shapes live in `apps/mobile/src/features/<feature>/data/dto/*.dto.ts`. When
> implementing a feature, lift that schema into `@starmagic/contracts` and make it the Fastify
> response schema — that is the definition of done for parity.

---

## 15. Open decisions

- **Content management**: hand-seed tables vs a lightweight CMS (Supabase Studio / Directus) for
  sound baths, courses, blog, events. Affects B2 effort most.
- **Coin packs pricing** & **Infinity tiers** (monthly/annual) — needed before B6.
- **Avoiding Supabase lock-in?** If yes, swap to self-hosted Postgres + custom JWT + R2 (see §2
  alternative); the rest is unchanged.
- **Push notifications** (Expo Push) — not in the mock surface yet; likely a fast follow.
