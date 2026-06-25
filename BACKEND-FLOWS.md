# Star Magic Healing — Backend Flows (full checklist)

> Every flow the backend must implement, grouped by domain, so nothing is missed.
> Markers: **⚠️ = easy to miss** (not in the 62 mock endpoints, but real — from the old app or
> implied by the feature). **Phase**: `L`=Launch/MVP · `2`=Phase 2 · `M`=Migration/cutover.
> Touches external systems noted in *(italics)*.

---

## 1. Identity & Account
- `L` Register (email/password) → create user, seed profile + stats, mint JWT
- `L` Login → verify password → access+refresh JWT  · **⚠️ lazy-verify vs old Laravel `login`** during migration *(Laravel)*
- `L` **⚠️ Token refresh** (rotate; app stores refresh but has no interceptor yet)
- `L` Logout / token revocation
- `L` Forgot password → email/OTP → reset  · **⚠️ needs an email/SMS provider** *(SMTP/Twilio)*
- `L` Verify OTP · Resend OTP
- `L` Change password
- `L` Edit profile (name/username/email/phone) · **⚠️ avatar upload** *(Bunny)*
- `L` Delete account → cascade data + revoke sessions
- `L` **⚠️ Device registration / FCM token** (multi-device, `update-fcm`, `delete-device`) *(FCM)*
- `L` **⚠️ Membership state** (free/infinity) derived from RevenueCat entitlement *(RevenueCat)*

## 2. Onboarding & Personalization
- `L` Get onboarding config + guides
- `L` Submit answers → persist → personalize home/recommendations
- `2` **⚠️ Recommendation logic** (recommended meditations/home uses answers + history)

## 3. Content delivery (CMS-backed)
- `L` Home feed composition (featured, continue, upcoming live, recommended, active-challenge overlay)
- `L` Library: categories · content list (filter by category) · content detail (movements, audio_url)
- `L` Meditations list
- `L` Player: track detail + **⚠️ resolve audio/HLS URL** from *(Bunny/Vimeo)*
- `L` Wellness: exercises · yoga
- `L` Blog: list · detail
- `L` Courses: list · detail (modules→lessons) · lesson detail · **mark lesson complete (progress)**
- `L` Support: FAQ · legal (terms/privacy)
- `L` **⚠️ Premium access gating** (free vs infinity vs annual vs purchased) — old app gated by `role_id`/`annual_subscription`; invisible in mocks but essential
- `L` **⚠️ Signed/expiring URLs** for premium media *(Bunny/Vimeo)*
- `L` **⚠️ Listening history** (`add-track-listening-history`) → feeds continue + recommend
- `L` **⚠️ Continue/resume** state per user+track

## 4. Personal library (playlists / vault / downloads)
- `L` Playlists: list · detail
- `2` **⚠️ Playlist CRUD** (create, rename, add/remove track, reorder) — old app builds playlists; mocks only read
- `L` Vault (saved/downloaded) list
- `2` **⚠️ Download/offline** management (client downloads + server refs, premium checks)
- `M` **⚠️ Migrate Firestore** vaults/playlists/history → Postgres *(Firestore)*

## 5. Practice & tracking
- `L` Breath: presets · preset detail · **save session**
- `L` Habits: list · detail · toggle (streak calc, week dots) → **coin reward on complete**
- `L` Challenges: active · day detail · complete day (→ rewards + coins)
- `L` Nutrition: today (macro aggregation vs goals) · log meal
- `L` **⚠️ Streak engine** (cross-feature daily streak; old app stored in Firestore) *(was Firestore)*
- `L` **⚠️ Activity logging** (`save-user-activity`, `update-last-activedate`) → drives streak/leaderboard/analytics

## 6. Magic Coins economy 🔵
- `L` Wallet (balance) · History (transactions) · Earn-rules (config) · Day-complete bonus
- `L` **⚠️ Coin ledger core** — append-only earn/spend, idempotency, balance projection
- `L` **⚠️ Earning triggers/rules engine** — who credits coins, when (habit done, challenge day, daily login, streak milestone…). Endpoints show the wallet, *not* the triggers
- `L` Spending (Seer messages) → server-authoritative debit
- `2` **⚠️ Coin packs purchase** (RevenueCat) → credit ledger *(RevenueCat)*

## 7. Leaderboard
- `L` Leaderboard read (rank, points, is_me)
- `L` **⚠️ Points computation** (from activity/sessions/coins) + ranking job
- `2` **⚠️ Scoping** (global / weekly / friends?) — confirm product intent

## 8. The Seer (AI) 🔵 *(Anthropic, WS)*
- `L` WS connect + auth
- `L` Send message → reserve coin → Anthropic stream → relay `ai:token` → persist → `ai:done` (+ refund on error)
- `L` Conversation persistence (history list/fetch) · **⚠️ delete/clear conversation**
- `L` Out-of-coins handling / recharge prompt
- `L` **⚠️ Rate limiting + prompt safety/moderation** (abuse, cost control)
- `2` **⚠️ System prompt / persona + tools** (can Seer recommend real practices/link content?)

## 9. Community (social) 🔵 *(Postgres + Bunny)*
- `L` Stories list (+ viewed state) · Feed list · Post detail + comments
- `L` Like/unlike · Add comment · Report post
- `L` **⚠️ Create post** (text + **image upload**) — mocks only read/like/comment
- `2` **⚠️ Create/expire stories** (24h lifecycle)
- `L` **⚠️ Moderation** — report queue, hide/remove content, admin review
- `2` **⚠️ Block/mute user**, profanity filter
- `L` **⚠️ Feed pagination + ranking**

## 10. Commerce & events
- `L` Cart: get · **⚠️ add / update qty / remove** (mocks only GET)
- `L` Checkout → place order (**⚠️ service fee 4.5**, Stripe intent, order record) *(Stripe)*
- `L` Order history
- `L` **⚠️ Coupons** (validate/apply — old `check-coupon-usage`)
- `L` Events: list (filter type) · detail · **book** (fee breakdown → Stripe) *(Stripe)*
- `L` Workshops list + access
- `2` **⚠️ Event scheduling/calendar** (old used Acuity + zoom_url) — replace or integrate *(Acuity?)*
- `2` **⚠️ Product catalog management** in CMS

## 11. Payments & subscription *(Stripe + RevenueCat)*
- `L` Plans display
- `L` Subscribe (RevenueCat purchase) → entitlement → set membership
- `L` Manage subscription (status, renews_on, cancel URL)
- `L` **⚠️ RevenueCat webhook** (renewals, cancels, billing issues, grace) → membership/coins
- `L` **⚠️ Stripe webhook** (`payment_intent.succeeded/failed`) → order paid / unlock
- `L` Payment methods: list · add (Stripe) · **⚠️ set default / remove**
- `2` **⚠️ Membership bonuses** (`membershipbonuses` — daily unlock schedule for subscribers)
- `2` **⚠️ Refunds / failed payment / dunning** handling

## 12. Notifications & reminders *(FCM/Expo)*
- `L` In-app notifications: list · mark read · delete
- `L` **⚠️ Push send** on events (new content, event soon, challenge nudge)
- `2` **⚠️ Scheduled reminders** (meditation reminders — old Remote Config `reminder_notification`) → scheduler/cron
- `2` **⚠️ Notification preferences** per user

## 13. Search & discovery
- `2` **⚠️ Search** (old app: `search_keyword` on blogs + search bar) — content/blog/course search

## 14. i18n / localization
- `2` **⚠️ Multi-language** (old app had language picker + countries/states) — content localization + locale negotiation

## 15. Sync middleware (transitional) ⏳ *(WP/Woo/Tutor → Postgres)*
- `M` Content sync (meditations/blogs/courses/events/wellness) — **⚠️ ACF/post-type → table mapping**
- `M` User sync (WP/Woo users) backfill + delta
- `M` Historical orders/subscriptions import (Woo)
- `M` Courses/lessons import (Tutor LMS)
- `M` **⚠️ Webhook receivers (need WP admin) or polling jobs (keys only)** — idempotent upsert
- `M` **⚠️ Deletion + conflict handling**, sync reconciliation/monitoring (counts match)

## 16. Migration & cutover (one-time)
- `M` **⚠️ User migration** (lazy verify + record create; bulk for stragglers; force reset)
- `M` Firestore personal-state migration → Postgres
- `M` Content migration WP → Payload CMS
- `M` **⚠️ Subscription reconciliation** (RevenueCat link by email/app_user_id)
- `M` Media reference integrity (Bunny/Vimeo refs)
- `M` **⚠️ Cutover + decommission** WP/Laravel/Woo/Tutor/Firestore; turn off sync

## 17. Platform / cross-cutting
- `L` Auth guard (JWT validation) + **⚠️ authorization/ownership checks** (edit own only, one like/post, author-only delete)
- `L` Error normalization (`{message}` + status → app's `auth/notFound/validation/server`)
- `L` Request validation (Zod at edge, shared `packages/contracts`)
- `L` **⚠️ Rate limiting** (auth, AI, report, checkout)
- `L` **⚠️ Idempotency keys** (payments, coins, orders, webhooks)
- `L` Media pipeline (upload, validate, signed URLs, premium gating) *(Bunny)*
- `2` **⚠️ Pagination** (mocks return full arrays → coordinated DTO change for feed/history/leaderboard/orders)
- `L` Observability (structured logs, Sentry, request IDs, metrics)
- `L` **⚠️ Config / feature flags** (replace Firebase Remote Config)
- `L` **⚠️ Secrets + key rotation** (rotate leaked WC/Tutor keys; Stripe secret + Anthropic key server-side)

## 18. Build & delivery
- `L` Scaffold `apps/api` (Fastify+Zod) + `packages/contracts` (lift app DTOs)
- `L` Prisma schema + migrations · **⚠️ seed config tables** (onboarding, breath presets, earn-rules, plans)
- `L` **⚠️ Payload CMS setup** (collections mirroring content models + access control + media)
- `L` `apps/sync` service skeleton
- `L` CI/CD + environments (dev/staging/prod) + EAS `EXPO_PUBLIC_API_URL` per profile
- `L` **⚠️ Contract tests** — live responses `.parse()` against shared Zod = parity guarantee (the safety net for the mock→live flip)
- `L` WebSocket infra (`@fastify/websocket`) implementing the app's `RealtimeGateway`

---

## Top 15 dễ bị xót (tổng hợp)
1. **Premium access gating** (free/infinity/annual/purchased) — logic vô hình trong mock
2. **Coin earning triggers** (rules engine) — mock chỉ có ví, không có "ai cộng coin khi nào"
3. **Listening history + continue/resume** — drives recommend/home
4. **Streak engine + activity logging** — cross-feature, từng ở Firestore
5. **Playlist CRUD** + **Cart CRUD** — mock chỉ có GET
6. **Create post / story + image upload** trong community — mock chỉ đọc
7. **Moderation** (report queue, gỡ nội dung)
8. **Coupons** + **Membership bonuses** (lịch unlock theo ngày cho subscriber)
9. **Webhooks** RevenueCat + Stripe (gia hạn/hủy/billing issue/refund/dunning)
10. **Token refresh interceptor** (app lưu refresh nhưng chưa có flow)
11. **Email/SMS provider** (OTP, reset, receipt)
12. **Scheduled reminders** (push theo lịch) + notification preferences
13. **Search** + **i18n/đa ngôn ngữ**
14. **Pagination** (mock trả full array → đổi DTO đồng bộ)
15. **Sync: ACF→table mapping, deletion/conflict, reconciliation** + **lazy user migration**

---

## Phase map (build theo thứ tự)
| Phase | Nhóm flow |
|---|---|
| **L — Launch/MVP** | 1 Identity · 2 Onboarding · 3 Content · 5 Practice · 6 Coins · 7 Leaderboard · 8 Seer · 9 Community (core) · 10 Commerce/events · 11 Payments · 12 Notifications (in-app) · 17 Platform · 18 Build · 15+16 Sync/lazy-auth (đủ để chạy trên backend mới) |
| **2 — Sau MVP** | Playlist/Cart CRUD · download/offline · coin packs · stories lifecycle · moderation nâng cao · scheduled reminders · search · i18n · pagination · membership bonuses · refunds/dunning · recommendation |
| **M — Migration/cutover** | Content→Payload · users→Postgres · Firestore→Postgres · sub reconciliation · tắt sync · **dẹp WP/Laravel/Woo/Tutor/Firestore** |
