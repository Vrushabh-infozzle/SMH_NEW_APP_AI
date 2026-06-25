# Star Magic Healing — API Docs (v2, owned backend)

> **Direction (decided):** build a NEW, fully-owned backend for maintainability. **WordPress +
> Laravel + WooCommerce + Tutor LMS are transitional only and will be fully retired** (phased).
> They are bridged during migration by a one-way **sync middleware** (WP → Postgres) and a
> **lazy auth** path, then decommissioned. The app ships unchanged (it already points at
> `EXPO_PUBLIC_API_URL`).
>
> **Core principle:** the new app calls **ONLY** the new backend — one base URL; it never talks to
> WordPress/Laravel. The gateway serves **every** response from its **own Postgres**. Any contact
> with WP is **internal, server-side, and temporary**: content is **pre-synced** into Postgres
> (the gateway reads its DB, it does not proxy WP per request) and users are **migrated** into
> Postgres (the only WP touch is a one-time password check for not-yet-migrated users, invisible
> to the app). *(Media bytes stream directly from the Bunny/Vimeo CDN via URLs the backend issues;
> push arrives via FCM/Expo — both normal, not app→backend data calls.)*

---

## Part 1 — Technologies

### 1.1 Target stack (what survives long-term)

| Tech | Role |
|---|---|
| **Fastify 5 + Zod** (TS, Node 20) — `apps/api` | The API gateway. Implements all 62 endpoints + the Seer WebSocket. Reads only its own Postgres. Holds every secret. |
| **`packages/contracts`** (shared Zod) | The 62 DTO schemas shared by app + gateway → contract drift = CI failure. |
| **Supabase Postgres** (managed) + **Prisma** | Single source of truth for everything: app data **and** content. Used as managed Postgres + Studio only (no GoTrue/PostgREST/Edge). |
| **Payload CMS** (TS, on the **same** Postgres) | Content authoring (meditations, courses, blogs, events) — replaces WordPress. Writes straight into the DB the gateway reads → **no sync in target state**. |
| **Own JWT auth** (access + refresh) | Users live in Postgres. We mint our own tokens (Supabase GoTrue not used — conflicts with WP lazy-migration). |
| **Anthropic Claude** + **`@fastify/websocket`** | "The Seer" — streamed token-by-token over WS (implements the app's `RealtimeGateway`). All realtime is Fastify WS. |
| **Stripe** + **RevenueCat** | Payments: Stripe (cards: cart/orders, event bookings) · RevenueCat (Infinity subscription + coin packs). External SaaS, owned accounts. |
| **Bunny.net** (storage + CDN) + **Vimeo** | Media: audio/video HLS + new user images (community/avatars). Bunny is the object store → no extra storage vendor. |
| **FCM** (or Expo Push) | Push notifications. Only remaining Firebase use; can move to Expo Push to drop Firebase entirely. |

### 1.2 Transitional only — retired at cutover ⏳

| System | Used during migration for | Dies when |
|---|---|---|
| **WordPress** | content authoring (until CMS live) + user records (sync source) | content moved to Payload + users migrated |
| **Laravel API** | the `login` endpoint for **lazy auth** verification | all users migrated |
| **WooCommerce / Tutor LMS** | historical orders/subscriptions/courses (one-time import) | commerce on Stripe + courses in Postgres |
| **Sync middleware** (`apps/sync`) | one-way WP → Postgres backfill + delta | WP retired (it is scaffolding, not permanent infra) |
| **Firebase Firestore** | existing personal state (streak/vaults/history) | migrated into Postgres |

### 1.3 Hosting

Gateway + sync on **Fly.io** (WebSocket-friendly) · DB on **Supabase** · CMS (Payload) co-located ·
reuse Stripe/RevenueCat/Bunny/Vimeo accounts. App env per EAS profile.

### 1.4 Architecture

**Target (WordPress gone):**
```
RN app ──HTTPS (Bearer JWT) + WS──▶  apps/api (Fastify)  ──reads──▶  Supabase Postgres
                                          │                              ▲
              Payload CMS (content authoring) ──writes──────────────────┘
                                          ├──▶ Stripe + RevenueCat  (payments)
                                          ├──▶ Bunny CDN + Vimeo     (media)
                                          └──▶ Anthropic             (The Seer, over WS)
```

**Transition (WordPress still alive, behind the sync):**
```
WordPress / Woo / Tutor ──▶  apps/sync  ──one-way upsert──▶  Supabase Postgres ◀── apps/api
        ▲ (authoring,                                                                 ▲
         legacy data)         Laravel /login  ◀── lazy verify (first login only) ─────┘
```

### 1.5 Source legend (per endpoint)

- 🟢 **CONTENT** — authored in the CMS, stored in Postgres. *(interim: ⏳ synced from WP until cutover)*
- 🔵 **APP DATA** — net-new, owned in Postgres.
- 💳 **EXTERNAL** — Stripe / RevenueCat / Vimeo / Bunny (owned SaaS accounts).
- ⏳ — during transition this is sourced via sync-from-WP / lazy-auth; flips to native at cutover.

---

## Part 2 — Conventions

- **Base URL**: `https://api.starmagic.dev/api/v1` (gateway, one origin).
- **Auth**: `Authorization: Bearer <jwt>`. Gateway mints **access + refresh** JWT. During transition,
  first login lazily verifies against Laravel `login`, then the user is fully native.
- **Responses**: bare **snake_case** entities (no envelope). Actions return `{ "ok": true }`.
- **Errors**: `{ "message": "..." }` + status → app maps `401/403→auth`, `404→notFound`, `422→validation`, `5xx→server`.
- **Timestamps**: absolute ISO 8601; relative ("2h") computed client-side.
- Every shape below is the **exact** contract from the app's Zod DTOs (`data/dto/*.dto.ts`).

---

## Part 3 — Endpoint reference (62)

### Auth — 🔵 APP DATA *(⏳ lazy-verify vs WP `login` during migration)*
**`POST /auth/login`** · **`POST /auth/register`**
```
req:  { email, password }            // register: + name/profile fields
resp: { access_token, refresh_token?, user: { id, name, email, avatar_url?, membership:'free'|'infinity' } }
```
**`POST /auth/forgot-password`** · **`/auth/verify-otp`** · **`/auth/resend-otp`** → `{ ok: true }`
**`POST /auth/refresh`** → `{ access_token, refresh_token }`

### Profile — 🔵  ·  Notifications — 🔵 (push via FCM/Expo)
**`GET /me`** · **`PUT /me`**
```
PUT req: { name?, username?, email?, phone? }
resp: { id, name, email, avatar, membership, stats:{ streak, sessions, minutes, coins } }
```
**`POST /me/change-password`** → `204` · **`DELETE /me`** → `204`
**`GET /notifications`** → `{ notifications:[{id,title,body,time,icon,read}] }`

### Home — 🔵 (composed from content + app data)
**`GET /home/feed`**
```
resp: { greeting_name, stats:{member,magic_score,magic_coins},
        featured:{id,kicker,title,subtitle,duration,live,image},
        continue:{id,title,minutes_left,progress,image}|null,
        upcoming_live:[{id,title,kind,when,image}],
        recommended:[{id,kicker,title,meta,image}],
        active_challenge:{title,journey_label,day_label,progress}|null }
```

### Onboarding — 🔵
**`GET /onboarding/config`** → `{ goals:[{id,label}], practices:[{id,label}], experience_levels:[{id,icon,title,description}], guidance_styles:[{id,icon,title,description}], reminder_options:[{id,icon,label}] }`
**`GET /guides`** → `{ guides:[{id,name,role,blurb,avatar}] }`
**`POST /onboarding`** → req `{ goals[],practices[],experience_level_id,guidance_style_id,reminder_option_id,guide_id }` → `{ ok:true }`

### Subscription plans — 🔵 config + 💳 RevenueCat
**`GET /plans`** → `{ plans:[{id,name:'Free'|'Infinity',price_label,period,features:[{label,included}],highlighted}] }`

### Library — 🟢 CONTENT
**`GET /categories`** → `{ categories:[{id,title,icon,image,count}] }`
**`GET /content?category=`** → `{ content:[{id,title,kicker,duration,image,category}] }`
**`GET /content/:id`** → `{ id,title,kicker,duration,image,category,description, movements:[{index,title,timestamp}], author, audio_url }`
**`GET /meditations`** → `{ content:[{id,title,kicker,duration,image,category}] }`

### Player — 🟢 CONTENT (audio/HLS via Bunny/Vimeo)
**`GET /tracks/:id`** → `{ id,kicker,title,subtitle,artwork,audio_url,duration_sec }`

### Playlist & Vault — 🔵 (migrate Firestore → Postgres)
**`GET /playlists`** → `{ playlists:[{id,title,cover_image|null,track_count,icon?}] }`
**`GET /playlists/:id`** → `{ playlist:{…}, tracks:[{id,title,artist,duration,artwork|null,downloaded}] }`
**`GET /vault`** → `{ items:[{id,title,image,size_label,downloaded}] }`

### Breath — 🔵
**`GET /breath/presets`** · **`/breath/presets/:id`**
```
item: { id:'pyramid'|'fire'|'dna'|'pineal'|'custom', name, title, description, icon,
        pattern:{inhale_sec,hold_sec,exhale_sec,hold_after_sec,cycles}, accent, image }
```
**`POST /breath/sessions`** → req `{preset_id,cycles_completed,total_cycles,duration_sec,completed_at}` → `{id,preset_id,duration_sec}`

### Habits — 🔵
**`GET /habits`** → `{ habits:[{id,title,icon,streak,done_today,week_dots:[bool]}] }`
**`GET /habits/:id`** → `{ id,title,icon,frequency,streak,done_today,grid_days:[bool],stats:[{label,value}],notes,coins_reward }`
**`POST /habits/:id/toggle`** → (habit summary)

### Challenges — 🔵
**`GET /challenges/active`** → `{ id,title,description,total_days,current_day, days:[{day,done}], rewards:[{id,title,detail,when,amount,currency}] }`
**`GET /challenges/active/days/:day`** → `{ day,challenge_title,title,subtitle,coins_reward, items:[{id,title,meta,image,done}] }`
**`POST /challenges/active/days/:day/complete`** → (active challenge) + credits coins ledger

### Leaderboard — 🔵
**`GET /leaderboard`** → `{ entries:[{rank,name,avatar,points,is_me}] }`

### Nutrition — 🔵
**`GET /nutrition/today`** → `{ calorie_goal,calories_consumed, macros:{protein:{current,goal},carbs:{current,goal},fat:{current,goal}}, meals:[{id,name,kcal,time,image}] }`
**`POST /nutrition/meals`** → req `{name,kcal,meal_type,protein,carbs,fat,image}` → `201 {id,name,kcal,time,image}`

### Wellness — 🟢 CONTENT
**`GET /wellness/exercises`** · **`/wellness/yoga`** → `{ items:[{id,title,kicker,duration,image,kind:'exercise'|'yoga'}] }`

### Community — 🔵 (Postgres + Bunny images + WS)
**`GET /community/stories`** → `{ stories:[{id,name,avatar,viewed}] }`
**`GET /community/feed`** → `{ posts:[{id,author:{name,avatar},tag,time_ago,text,image|null,likes,comments,liked}] }`
**`GET /community/posts/:id`** → `{ post:{…}, comments:[{id,author:{name,avatar},time_ago,text,likes}] }`
**`POST /community/posts/:id/like`** → (post) · **`/comments`** req `{text}` → (comment) · **`/report`** → `204`

### Events — 🟢 CONTENT + 💳 booking via Stripe
**`GET /events?type=`** · **`/events/:id`** → `{ id,title,host:{name,avatar,role?},date,time,price,image,location,about,spots_left,type,agenda:[{title,duration}] }`
**`POST /events/:id/book`** → `{ id,event_id,event_title,date,image,ticket_price,fees:[{label,amount}],total,status }`
**`GET /workshops`** → `{ workshops:[{id,title,subtitle,date,image,included,subscription,share_url}] }`

### Blog — 🟢 CONTENT
**`GET /blog`** · **`/blog/:id`** → `{ id,image,title,category,read_time,excerpt,author:{name,role,avatar},body:[string],featured? }`

### Courses — 🟢 CONTENT
**`GET /courses`** → `{ courses:[{id,title,instructor,cover,lesson_count,duration_label,progress,description}] }`
**`GET /courses/:id`** → `{ course:{…}, modules:[{id,title,lessons:[{id,title,duration_label,video_url,completed}]}] }`
**`GET /lessons/:id`** · **`POST /lessons/:id/complete`** → `{ id,title,duration_label,video_url,completed }`

### Commerce — 🔵 own orders + 💳 Stripe
**`GET /cart`** → `{ items:[{id,title,subtitle,price,qty,image}] }`
**`GET /orders`** → `{ orders:[{id,items:[…],total,status:'confirmed'|'pending'|'cancelled',date}] }`
**`POST /orders`** (checkout) → req `{items:[{id,qty}]}` → (order) *(gateway adds `service_fee` 4.5; Stripe intent)*

### Payments — 💳 Stripe + RevenueCat
**`GET /subscription/manage`** → `{ plan,renews_on,price_label,status:'active'|'past_due'|'cancelled',perks:[string],details:[{label,value}] }`
**`GET /payment-methods`** → `{ methods:[{id,brand:'visa'|'mastercard'|'amex'|'discover',last4,expiry,is_default}] }`
**`POST /payment-methods`** → req `{cardholder,number,expiry,cvv}` → (method) *(Stripe Customer; never stores PAN)*

### Support — 🟢 CONTENT
**`GET /support/faq`** → `{ items:[{category,q,a}] }`
**`GET /support/legal/:kind`** → `{ title,updated,sections:[{heading,body}] }`

### The Seer (AI) — 🔵 · WebSocket
```
client → connect WS (JWT) → subscribe ai:token | ai:done | ai:error
client → send 'ai:message' { conversation_id?, text }
server →  reserve 1 coin (ledger txn; ai:error 'insufficient_coins' if 0)
       →  Anthropic stream → 'ai:token' {chunk} … → 'ai:done' { message_id, coins_balance }
          (refund coin on upstream error)
```

### Rewards / Magic Coins — 🔵 (append-only ledger)
**`GET /coins/wallet`** → `{ balance,currency:'MGC'|'Stars',weekly_earned }`
**`GET /coins/history`** → `{ transactions:[{id,title,detail,when,amount,kind:'earn'|'spend',icon}] }`
**`GET /coins/earn-rules`** → `{ rules:[{icon,title,detail,coins}] }`
**`GET /coins/day-complete`** → `{ eyebrow,title,message,coins_earned }`

---

## Part 4 — Webhooks (server-only)
- **Stripe** `POST /webhooks/stripe` — `payment_intent.succeeded` → mark order paid, unlock content.
- **RevenueCat** `POST /webhooks/revenuecat` — entitlement change → set `membership`, credit coin packs. Idempotent on event id.

---

## Part 5 — Source matrix (target state)
| Source | Endpoints |
|---|---|
| 🟢 **CONTENT** (CMS/Postgres) | library, player, wellness, blog, courses, events(data), support |
| 🔵 **APP DATA** (Postgres) | auth, profile, notifications, home, onboarding, playlists, breath, habits, challenges, leaderboard, nutrition, community, commerce(orders), coins, The Seer |
| 💳 **EXTERNAL** | payments, subscription, event booking (Stripe/RevenueCat); media (Bunny/Vimeo); AI (Anthropic) |

After cutover **nothing reads WordPress** — content comes from the CMS, all on one Postgres.

---

## Part 6 — Migration roadmap (WordPress retirement)

| Phase | Goal | WordPress role |
|---|---|---|
| **A — Launch on new backend** | Stand up `apps/api` + Postgres; `apps/sync` backfills + delta-syncs WP content & users → Postgres; lazy auth vs Laravel `login`. App goes live reading Postgres. | Alive (authoring + sync source) |
| **B — Own content** | Stand up **Payload CMS** on the same Postgres; migrate content authoring WP → Payload; stop content sync. | Authoring stops |
| **C — Own commerce/courses/users** | Commerce fully on Stripe + own `orders`; courses/lessons native; finish user migration (stragglers get reset link); migrate Firestore personal-state → Postgres. | Data source only |
| **D — Retire WP** | Turn off `apps/sync`; decommission WordPress + Laravel + WooCommerce + Tutor LMS + Firestore. | **Gone** |

> The sync middleware is **scaffolding with a defined end-of-life** — don't over-invest in it.

---

## Part 7 — Security
- **Rotate** the leaked WooCommerce (`ck_`/`cs_`) + Tutor LMS keys before the sync uses them; keys live only in `apps/sync`, never the app.
- **Stripe secret** only in the gateway (old app leaked it to the client).
- RN app holds only RevenueCat publishable keys.

## Open items (recommend defaults; confirm to lock)
1. **CMS = Payload** (TS, same Postgres → no target-state sync). OK, or prefer Strapi/Directus?
2. **Sync = webhook** (needs WP admin) vs **polling** (keys only) → depends on WP admin access.
3. **User migration = lazy** (recommended; needs only `login`) vs bulk export (needs WP DB).
4. **Supabase** as managed Postgres + Studio (auth=own JWT, storage=Bunny, realtime=Fastify WS) — confirm, or use Neon/Fly Postgres if you don't want the Supabase bundle.
