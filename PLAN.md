# Star Magic — Rebuild Plan (v2)

> Làm lại toàn bộ **Star Magic Healing** (app wellness/tâm linh): **frontend Expo React Native** + **backend mới hoàn toàn**, **full parity** với app production hiện tại, theo **design system premium** (`star-magic-premium`).
> Thư mục build mới: `/Volumes/Development/upworks/smh`.

---

## 0. Bối cảnh & quyết định đã chốt

**Nguồn 1 — App production hiện tại (`/Volumes/Development/upworks/SMH-App`)**
- Flutter 3.35.4, clean architecture (layers + features), Bloc/Cubit + GetIt. **v5.15.1+177**, đang live App Store (id `1531328255`) + Play. Package `com.starmagichealing.infinityapp`.
- Backend đang chạy: **Laravel** REST (`api.starmagichealing.org`) + **WooCommerce** (commerce) + **Tutor LMS** (khoá học) + **Firebase** (FCM/Analytics/Crashlytics/Remote Config). Auth email/password + Bearer token.
- Payments: **Stripe** (one-time, GBP) + **RevenueCat** (IAP subscription). Media: `just_audio`/`audio_service` (phát nền), YouTube/Vimeo/HLS. ~69 màn, 37+ model.
- → Đây là **spec thực tế** cho full parity (sát hơn cả Figma/brief).

**Nguồn 2 — Design system premium (claude.ai/design · `d1302bb3…`)**
- ~55 màn React (preview), router state-machine trong `ui_kits/star-magic-premium/index.html`.
- Hướng editorial/luxe (Calm/Mindvalley): **Instrument Serif** (display) + **Hanken Grotesk** (UI) + **Space Grotesk** (số/timer); nền parchment ấm `#faf6ec` + navy vũ trụ `#041a2d`, vàng điểm nhấn mảnh, ảnh full-bleed, motion nhẹ + reduced-motion.
- Tab bar: **Home · Explore · ★ Plans · Saved(Community) · Profile** + AI "The Seer" (FAB) + Side Menu.
- Quy ước: **header không có divider đáy**. Token sẵn: `tokens/{colors,typography,spacing,fonts}.css`.

**Quyết định:**
| Hạng mục | Chốt |
|---|---|
| Frontend | **Expo React Native + TypeScript** (bám design React, OTA update) |
| Backend | **Xây mới hoàn toàn** — thay Laravel/WooCommerce/Tutor LMS |
| Scope v1 | **Full parity** — toàn bộ feature app hiện tại, trong design premium |
| Giữ lại (external) | **Stripe, RevenueCat, FCM, S3/CDN, Claude API** (không rebuild) |

**"Backend mới" gồm:** app API + DB + auth + content/library + breathwork + habits + nutrition + community + events + commerce (giỏ/đơn/sản phẩm) + subscription/entitlement + LMS + rewards/coins + notifications + AI Seer.
**KHÔNG rebuild:** Stripe/RevenueCat (chỉ tích hợp + webhook), FCM/Expo push, object storage, video transcode/CDN, Claude API.

---

## 1. Kiến trúc mục tiêu

### 1.1 Monorepo
```
smh/
├─ apps/
│  ├─ mobile/        # Expo RN app (expo-router)
│  └─ api/           # Backend (NestJS)
├─ packages/
│  ├─ shared/        # types + zod schemas dùng chung FE/BE
│  ├─ ui/            # design-system RN (tokens, components)
│  └─ config/        # eslint/tsconfig/prettier base
├─ design-ref/       # bản import từ claude.ai/design (screens .jsx, tokens, helpers) — REFERENCE
└─ PLAN.md
```
- Quản lý: **pnpm workspaces + Turborepo**. TS strict toàn repo. Validation **zod** chia sẻ FE/BE (1 nguồn sự thật).
- API **contract-first**: NestJS xuất **OpenAPI** → sinh client types cho mobile (`openapi-typescript`).

### 1.2 Frontend — Expo React Native
| Lớp | Lựa chọn |
|---|---|
| Framework | Expo SDK (mới nhất) + **expo-router** (file-based) + TS |
| Kiến trúc | feature-first: `src/features/*` (presentation/data/domain) + `src/core` + `src/shared` |
| Server state | **TanStack Query** (cache, ret/refetch, offline persistence) |
| Client state | **Zustand** (auth/session, player, breath engine, cart) |
| Networking | `axios` + interceptor (refresh token, error map), client sinh từ OpenAPI |
| Design system | `packages/ui`: `tokens.ts` từ design tokens; fonts qua `expo-font` (Instrument Serif / Hanken Grotesk / Space Grotesk) |
| Media | **react-native-track-player** (audio nền + lockscreen) · **expo-video** (video/HLS) |
| Payments | **react-native-purchases** (RevenueCat, IAP) + **@stripe/stripe-react-native** (one-time) |
| Push | **expo-notifications** (+ FCM credentials) |
| Storage | `expo-secure-store` (token) · MMKV (cache) · **SQLite/WatermelonDB** (download offline) |
| Motion/SVG | **reanimated** + moti (+ reduced-motion) · `react-native-svg` |
| Realtime | socket.io-client (feed, AI stream, live workshop) |
| i18n | i18next (app cũ đa ngôn ngữ) |
| Build/Deploy | **EAS Build/Submit** + **EAS Update** (OTA) |

### 1.3 Backend — **NestJS** (khuyến nghị)
| Lớp | Lựa chọn |
|---|---|
| Framework | **NestJS + TS**, modular theo domain, REST + OpenAPI |
| DB | **PostgreSQL** + **Prisma** ORM (migrations, type-safe) |
| Cache/Queue | **Redis** + **BullMQ** (reminder, streak rollover, email, push, reconcile IAP) |
| Auth | **JWT access+refresh**, email/password + **OTP email**, **Apple/Google** social (mới), device register, reset password |
| Storage/Media | **S3/Cloudflare R2** (signed URL) + **Mux/Cloudflare Stream** (HLS audio/video) |
| Payments | **Stripe** (server SDK + webhook) · **RevenueCat** webhook → entitlement |
| Push/Email | **FCM** (server) + Expo push · email (Resend/SES) |
| Search | Postgres FTS hoặc **Meilisearch** (library + community) |
| Realtime | WebSocket gateway (community, AI chat streaming, live call) |
| AI "The Seer" | **Claude API** (streaming) + metering qua **Magic Coins** |
| Quan sát | pino logs, **Sentry**, healthcheck, rate-limit |
| Admin/CMS | Admin API + cân nhắc CMS nhẹ (Strapi/Payload) cho content team |

> **Lựa chọn thay thế (cần bạn xác nhận §8):** **Supabase** (nhanh nhất: Postgres + Auth + Storage + Realtime managed, ít boilerplate) — đổi lại ít kiểm soát logic phức tạp (commerce/LMS/AI). **Laravel mới** (quen team cũ, Eloquent). Plan dưới đây **agnostic** ở phần domain model + phasing; chỉ phần hạ tầng đổi theo stack.

### 1.4 Infra
- API container (Docker) → **Fly.io/Render/Railway** (hoặc AWS ECS). Postgres + Redis managed. R2/S3 + CDN.
- CI/CD **GitHub Actions**: lint/test/build; EAS cho mobile. Env **dev/staging/prod**, secrets manager.

---

## 2. Domain model (chuẩn hoá từ app hiện tại)

**Identity & onboarding:** `User`, `Profile`, `Session/RefreshToken`, `Device`, `OnboardingAnswer`, `GuidePreference` (AI guide), `NotificationPreference`, `FcmToken`.

**Content / library:** `Category`, `Track` (audio: meditation, light language, free healing, high-vibration), `Video`, `Article/Blog`, `MysterySchoolTeaching`, `Playlist`, `PlaylistItem`, `Vault`, `VaultItem`, `Download`, `Saved/Favorite`, `PlayHistory`.

**Breathwork:** `BreathPreset` (pyramid/fire/dna/pineal + custom), `BreathSessionLog`.

**Habits & challenges:** `Habit`, `HabitLog`, `Streak`, `Challenge`, `ChallengeDay`, `ChallengeEnrollment`.

**Nutrition:** `Meal`, `MealLog`, `NutritionGoal`, `Intake`.

**Community:** `Post/Thread`, `Comment`, `Reaction(Like)`, `Story`, `Report`, `Block`.

**Events & workshops:** `Event`, `Workshop`, `Booking`, `LiveCall`.

**Commerce:** `Product`, `Cart`, `CartItem`, `Order`, `OrderItem`, `Coupon`, `BillingAddress`, `PaymentMethod`.

**Subscription & entitlement:** `Plan` (Free / Infinity), `Subscription`, `Entitlement`, `IapReceipt`, `StripeCustomer`.

**Rewards:** `CoinWallet` (Magic Coins + Stars), `CoinTransaction`, `Reward`, `RewardRedemption`, `LeaderboardEntry`.

**LMS:** `Course`, `CourseModule`, `Lesson`, `LessonProgress`, `CourseEnrollment`.

**AI:** `Conversation`, `Message`, `TokenLedger`.

**Hệ thống:** `FeatureFlag/RemoteConfig`, `Localization`, `AuditLog`.

---

## 3. Bản đồ Màn ↔ Feature ↔ API (premium screens → full parity)

| Nhóm | Màn (design premium) | API chính |
|---|---|---|
| **Auth** | splash, walkthrough×3, register, otp, login, forgot/setpassword | `/auth/*` (register, login, refresh, otp, reset), social |
| **Onboarding** | onboarding (multi-step), guideselect, subscription/plans, plandetail | `/onboarding`, `/guides`, `/plans` |
| **Home** | home (hero/continue/for-your-evening/quiet-practices) | `/home/feed`, `/continue`, `/recommended` |
| **Library** | library/explore, meditations, category, content detail, session detail | `/categories`, `/tracks`, `/content/:id` |
| **Player** | player (breathing orb, transport), playlist, playlistdetail | `/tracks/:id/stream` (signed HLS), `/playlists/*`, `/history` |
| **Vault/Download** | (parity) vault, vault detail, downloads | `/vaults/*`, `/downloads` |
| **Breathwork** | breath, breathlist, breathsettings, session, well-done | `/breath/presets`, `/breath/logs` |
| **Habits** | habit, habitdetail, challenge, challengeday, leaderboard | `/habits/*`, `/challenges/*`, `/leaderboard` |
| **Nutrition** | nutrition, meal, exercise, yoga | `/nutrition/*`, `/meals/*` |
| **Community** | community feed, thread/comments, stories, report/block | `/posts/*`, `/comments/*`, `/reactions`, `/reports` |
| **AI Seer** | guide (chat 3 states) | `/ai/conversations`, WS stream, coins metering |
| **Events/Commerce** | events, eventdetail, workshops, livecall, commerce(cart/checkout), orders | `/events/*`, `/workshops/*`, `/cart`, `/orders/*`, Stripe |
| **Subscription/Pay** | subscription, payment (manage/add card/success) | `/subscriptions/*`, `/payments/*`, RevenueCat webhook |
| **Rewards** | rewards, magiccoins, coins-stars | `/coins/*`, `/rewards/*` |
| **Profile/Settings** | profile, settings(edit/change-pw/delete), notifications, support(faq/terms/privacy), side menu | `/me`, `/settings/*`, `/notifications`, `/support/*` |
| **LMS** | (parity) course list/detail, lesson player, progress | `/courses/*`, `/lessons/*`, `/progress` |

---

## 4. Lộ trình theo phase (mỗi phase = BE endpoints + DB + RN screens + tests)

- **Phase 0 — Foundations.** Monorepo (pnpm/Turbo); `design-ref/` import từ claude.ai/design; `packages/ui` (tokens.ts + fonts + ~25 component lõi: Button/GoldButton/Input/Card/SessionCard/CategoryTile/ProgressRing/TabBar/TopBar/StarMark/BreathOrb…); expo-router skeleton + glass tab bar + AI FAB; API scaffold (NestJS + Prisma + Postgres + auth module rỗng); CI + EAS.
- **Phase 1 — Auth + Onboarding.** Đăng ký/đăng nhập/OTP/quên mật khẩu, social Apple/Google, refresh-token; onboarding intake + guide select; plans/paywall (mock entitlement). Token vào SecureStore.
- **Phase 2 — Home + Library + Player.** Content model + signed HLS streaming; home feed; explore/library/category/content/session; **player audio nền** (track-player) + video; playlists; vault/downloads offline.
- **Phase 3 — Breathwork.** Engine pacer (pyramid/fire/dna/pineal + custom timer) port chuẩn từ app cũ; logs; well-done.
- **Phase 4 — Habits + Challenges + Nutrition.** Streak ring/week strip; challenges/day grid; meal tracker + macro; nutrition/exercise/yoga.
- **Phase 5 — Community + AI Seer.** Feed + stories + thread/comments + report/block (moderation); AI "The Seer" chat streaming + coins metering (Claude API).
- **Phase 6 — Events + Workshops + Commerce.** Events marketplace + detail + booking; workshops + live call; cart/checkout/orders (Stripe).
- **Phase 7 — Subscription + Payments + Rewards.** Subscription manage + add card; **Stripe + RevenueCat entitlement** end-to-end; magic coins/stars; leaderboard; rewards history.
- **Phase 8 — Profile + Settings + Notifications + Support.** Profile/edit/change-pw/delete; notifications feed + **push** (FCM/Expo); settings; FAQ/terms/privacy; side menu.
- **Phase 9 — LMS.** Course list/detail, lesson player, progress, enrollment.
- **Phase 10 — Hardening & Launch.** Offline, i18n, a11y, analytics, performance, **E2E (Maestro/Detox + supertest)**, data migration, store submission (giữ bundle id để liền mạch subscriber).

---

## 5. Migration dữ liệu
- **Nếu có quyền** vào DB Laravel/WooCommerce: ETL → Postgres mới (users + rehash/strategy reset password, orders, subscriptions, content, coins). Map **Stripe customer** + **RevenueCat** entitlement để **không double-charge** subscriber đang trả tiền.
- **Nếu không có quyền:** seed mới + re-import content; user đăng nhập lại / migrate qua email.
- Giữ `com.starmagichealing.infinityapp` ⇒ bản update phải **đủ parity** để qua review & không mất quyền lợi subscriber hiện hữu.

---

## 6. Rủi ro & giảm thiểu
- **Greenfield FE+BE+parity = rất lớn** → cắt lát theo phase, contract-first (OpenAPI/zod), demo chạy được sau mỗi phase.
- **Đổi Flutter→RN = làm lại native** (audio nền, IAP, push, breath engine) vốn Flutter đã có sẵn → dùng `react-native-track-player`/RevenueCat trưởng thành; PoC audio nền + IAP **ngay Phase 0–2** để khử rủi ro sớm.
- **Tính đúng entitlement** (Stripe + IAP) → 1 nguồn sự thật `Entitlement` + webhook reconcile (BullMQ).
- **Chi phí AI** → hard-cap qua Magic Coins + rate-limit.
- **App Store continuity** → cùng bundle id ⇒ không được hụt feature so với bản live.

---

## 7. Chuẩn kỹ thuật
TS strict · eslint/prettier · zod shared · conventional commits · test: jest/vitest (unit) + supertest (API) + Maestro (E2E mobile) · Storybook cho `packages/ui` · Sentry + analytics.

---

## 8. Cần bạn xác nhận trước khi chạy Phase 0
1. **Backend stack:** **NestJS + Postgres + Prisma** (khuyến nghị) — hay **Supabase** (nhanh) / **Laravel mới** (quen)?
2. **Quyền truy cập backend cũ** (Laravel/WooCommerce DB) để migrate user/đơn/subscription? Có / Không.
3. **Giữ bundle id + app store listing** (`com.starmagichealing.infinityapp`, id `1531328255`) để liền mạch subscriber — đúng không?
4. **AI Seer** dùng **Claude API** — ok?
5. **Media hosting**: **Mux/Cloudflare Stream** (HLS managed) — hay tự host S3+CloudFront?
6. **Monorepo** (pnpm+Turbo, 1 repo) — hay tách mobile/api 2 repo?

> Sau khi bạn chốt §8, tôi bắt đầu **Phase 0**: dựng monorepo, import `design-ref/` từ claude.ai/design, build `packages/ui` (tokens + fonts + component lõi) và scaffold NestJS + auth.
