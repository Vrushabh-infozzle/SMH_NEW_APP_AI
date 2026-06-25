# Star Magic Healing — Build Plan theo FLOW

> Mục tiêu: **không sót, không sai.** Mỗi flow = 1 lát cắt dọc (endpoint + bảng + app + SaaS) có
> **tiêu chí Done** rõ ràng. Phase xếp theo **thứ tự phụ thuộc** — làm đúng thứ tự là không vỡ.
> Cross-ref chi tiết màn: `FEATURE-DETAIL-1..5`. Stack: `SELF-HOST-STACK.md`.

## 🔒 Luật xuyên suốt (guardrail để không SAI)
- **Contract = mock của app**: response **snake_case**, đúng Zod DTO (`packages/contracts`); lệch = CI fail.
- **Server-authoritative**: tier/membership + coins KHÔNG tin client; check ở server.
- **Idempotency** mọi mutation tiền/coins/webhook (key duy nhất).
- **Signed URL ngắn hạn** cho media premium (Bunny token).
- **Migration = 1 lần, script vứt** (không sync liên tục, không `legacy_wp_id` trong schema app).
- **Mỗi flow Done** = (a) endpoint trả đúng DTO · (b) **contract-test** `.parse()` xanh · (c) authz/tier đúng · (d) edge case xử lý · (e) app gọi thật chạy.

---

# PHASE 0 — Foundation (bắt buộc trước mọi feature)
| Flow | Scope | Done when |
|---|---|---|
| **F0.1 Scaffold** | `apps/api` (Fastify+Zod) · Prisma · `packages/contracts` (lift Zod từ app) · `docker-compose` (caddy+api+postgres+payload+backup) · `.env` | `docker compose up` chạy, app `live` mode chạm `/health` 200 |
| **F0.2 Platform middleware** | auth guard · error envelope `{message}` · Zod validate · rate-limit · helmet · CORS · pino+Sentry · idempotency util · signed-URL util · healthcheck | request lỗi map đúng `auth/notFound/validation/server`; rate-limit chặn |
| **F0.3 VPS security** | UFW (80/443+SSH) · SSH key-only · fail2ban · unattended-upgrades · Postgres không expose · Caddy auto-TLS | scan: chỉ 80/443 mở; HTTPS valid; 5432 đóng |
| **F0.4 Backup** | `pg_dump` cron mã hoá → offsite (Bunny/R2) · retention 7/4/3 · **test restore** | restore ra DB tạm thành công 1 lần |
| **F0.5 Better Auth base** | cài Better Auth trong Fastify · bảng `user/session/account/verification` (Postgres) · cấu hình secret | health auth OK |

---

# PHASE 1 — Identity & Access (mọi thứ phụ thuộc)
| Flow | Scope (endpoint · bảng · SaaS) | Deps | Done when |
|---|---|---|---|
| **F1.1 Guest session** | `POST /auth/guest` · token tier=guest | F0.5 | mở app có token guest; gọi public OK |
| **F1.2 Register + OTP** | `POST /auth/register` · `/auth/verify-otp` · `/auth/resend-otp` · SMTP/SMS | F0.5 | đăng ký → nhận OTP → verified |
| **F1.3 Login** | `POST /auth/login` (email/phone+pass) | F0.5 | login đúng → SessionDto |
| **F1.4 Social login** | `POST /auth/google` · `/auth/apple` (verify JWKS) · `auth_identities` linking | F1.3 | Google+Apple → JWT mình; link theo email |
| **F1.5 Refresh + rotation** | `POST /auth/refresh` · reuse-detection · app interceptor 401→refresh | F1.3 | access hết hạn tự refresh; reuse → revoke family |
| **F1.6 Forgot/Reset** | `POST /auth/forgot-password` · `/auth/reset-password` | F1.2 | reset đổi pass thành công |
| **F1.7 Logout** | revoke refresh family | F1.5 | logout → token chết |
| **F1.8 Guest→user merge** | gộp data guest khi signup/login | F1.1,F1.2 | onboarding/recently-played của guest theo sang acct |
| **F1.9 Migration users (1 lần)** | script Woo/Laravel → `users` · **reset hết** hoặc **lazy-verify** *(chốt)* | F1.3 | user cũ đăng nhập được trên hệ mới |
| **F1.10 Tier gating** | claim `tier` trong token · route-guard · resource-guard (`tier_required`) · signed media | F1.3 | route/content khoá đúng theo tier; media premium chỉ cấp khi đủ quyền |

---

# PHASE 2 — Onboarding & Profile
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F2.1 Onboarding 5 bước** | `GET /onboarding/config` · `/guides` · `POST /onboarding` · `onboarding_answers` | P1 | nộp answers → lưu; user cũ làm khi login đầu |
| **F2.2 Choose/Change Guide** | guide_id trong answers/profile | F2.1 | đổi guide phản ánh ở Seer |
| **F2.3 Profile view/edit** | `GET/PUT /me` (avatar upload Bunny, bio, country/city/location) · `profile_stats` | P1 | sửa profile + upload avatar OK |
| **F2.4 Change pass / delete acct** | `POST /me/change-password` · `DELETE /me` (cascade) | P1 | đổi pass; xoá acct cascade + revoke |
| **F2.5 Push prefs + device** | `devices` (FCM token) · `push_preferences` | P1 | đăng ký FCM token; bật/tắt loại push |

---

# PHASE 3 — Content (CMS + read)  ⚠️ cần content trước các feature đọc
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F3.1 CMS setup** | Payload collections: meditation/light-language/teaching/recipe/blog/event/course/wellness · access control · media | P0 | đội nội dung tạo bài, lưu vào Postgres |
| **F3.2 Content migration (1 lần)** | script WP → Postgres/CMS (HTML, ảnh, vimeo/bunny ref) | F3.1 | 113 blog/104 yoga/46 exercise/37 free-healing/32 workshop nhập đủ |
| **F3.3 Home feed** | `GET /home/feed` (compose: featured/continue/recommended/active-challenge/coins) | P1,F3.2,P5,P6 | home trả đúng DTO, theo tier |
| **F3.4 Library browse/detail** | `GET /categories` · `/content[?cat]` · `/content/:id` · `/meditations` · **server-side search + pagination** | F3.2,F1.10 | duyệt/search/detail; item locked đúng |
| **F3.5 Player** | `GET /tracks/:id` · signed URL · `playback_progress` · `listening_history` | F3.4 | phát nhạc; continue cross-device; log listen |
| **F3.6 Completion reward** | hoàn thành → `coin_ledger` (session_complete) | F3.5,P6 | xong session → +coins, màn reward |
| **F3.7 Wellness (exercise/yoga)** | `GET /wellness/exercises` · `/yoga` · `POST /wellness/:id/complete` | F3.2 | list/detail + mark-complete + progress |
| **F3.8 Blog** | `GET /blog` · `/blog/:id` · `POST /blog/:id/save` (paginated) | F3.2 | list/detail/share/save |
| **F3.9 Support** | `GET /support/faq` · `/support/legal/:kind` · `POST /support/tickets` (+device_info) | P1 | FAQ/legal hiển thị; gửi ticket Get-Help |

---

# PHASE 4 — Personal library
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F4.1 Playlist CRUD** | `GET /playlists[/:id]` · `POST /playlists`(cover) · `PATCH`(rename/pin) · `DELETE` · tracks add/remove/reorder/queue | F3.5 | tạo+cover/pin/rename/xoá/sắp xếp track |
| **F4.2 Vault/downloads** | `GET /vault` · save · `downloads` · offline refs | F3.5 | lưu vault + đánh dấu downloaded |
| **F4.3 Firestore→PG migration** | playlists/vaults/history/streak → Postgres *(giữ trash/restore? chốt)* | F4.1,F4.2 | data cá nhân cũ chuyển sang, không mất |

---

# PHASE 5 — Practice & tracking
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F5.1 Breath Pacer** | `GET /breath/presets` · `POST /breath/sessions` · `breath_routines`(save/load) · `breath_music` · asset giọng Jerry | P1,P6 | 5 practice + settings + save routine (Postgres) + log session → coins/streak |
| **F5.2 Habit Tracker** | `GET /habits[/:id]` · `POST /habits` · `/:id/toggle` · `habit_logs`(done/frozen) · reminder | P1,P6,P10 | CRUD habit + streak/momentum/freeze + coins |
| **F5.3 Challenges** | `GET /challenges` · `/active[/days/:day]` · `POST /:id/enroll` · `/days/:day/complete` · rewards | F3.2,P6 | list/enroll/day-complete + progress + coins |
| **F5.4 Nutrition/Meal** | `GET /recipes[?cat]` · `/recipes/:id` · `GET /nutrition/today` · `POST /nutrition/meals` · goals | F3.2 | recipes (content) + meal log + macro + goal |
| **F5.5 Streak + activity** | `activity_log` · streak engine (cross-feature) | P5 | streak tăng khi practice; feed leaderboard |

---

# PHASE 6 — Gamification (coins là nền cho nhiều flow → làm sớm)
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F6.1 Coins ledger** | `coin_accounts`/`coin_ledger` (currency magic\|star) · earn triggers · spend · idempotency · `GET /coins/wallet\|history\|earn-rules\|day-complete` | P1 | earn/spend đúng, idempotent; **Magic + Star** tách bạch |
| **F6.2 Leaderboard** | `GET /leaderboard?period=` · points từ activity · ranking job | F5.5 | tabs Today/Week/All · highlight self |

> ⚠️ F6.1 nên làm **ngay sau Phase 1** vì F3.6/F5.x/F7 đều cộng/trừ coins.

---

# PHASE 7 — The Seer (AI) · WebSocket
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F7.1 WS gateway** | `@fastify/websocket` impl `RealtimeGateway` · auth WS | P1 | client connect WS có JWT |
| **F7.2 Seer chat** | `ai:message`→reserve coin→Anthropic stream→`ai:token/done`→persist→refund-on-error · `conversations`/`ai_messages` | F7.1,F6.1 | stream token thật; trừ coin server-side |
| **F7.3 Lịch sử chat** | list/fetch/clear conversation | F7.2 | xem lại hội thoại |
| **F7.4 Rate-limit + safety** | giới hạn lượt · prompt safety | F7.2 | chống abuse/cost |

---

# PHASE 8 — Community
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F8.1 Feed + stories** | `GET /community/feed` · `/stories` · pagination | P1 | feed + tabs category |
| **F8.2 Create post** | `POST /community/posts` (text+ảnh Bunny) | F8.1 | đăng post có ảnh |
| **F8.3 Comment/like** | `GET /posts/:id` · `POST /:id/comments` · `/like` | F8.1 | thread + like + reply |
| **F8.4 Report + moderation** | `POST /:id/report` · `reports` queue · `blocks` · admin xử lý | F8.1 | report vào queue; block user |
| **F8.5 My posts** | `GET /community/me/posts` · edit/delete | F8.2 | sửa/xoá post của mình |

---

# PHASE 9 — Commerce & Payments
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F9.1 Subscription** | `GET /plans` · RevenueCat purchase · **webhook `/webhooks/revenuecat`**→membership/coins · `GET /subscription/manage` (upgrade/cancel) | P1,F6.1 | mua sub → entitlement → tier cập nhật |
| **F9.2 Cart** | `GET /cart` · add/qty/remove | P1 | cart CRUD |
| **F9.3 Checkout** | `POST /orders` · Stripe intent · service+platform fee · VAT · **Star Coins redeem** · coupon | F9.2,F6.1 | đặt hàng + thanh toán Stripe |
| **F9.4 Stripe webhook** | `/webhooks/stripe` `payment_intent.succeeded`→paid/unlock/grant · idempotent | F9.3 | webhook mở khoá đúng |
| **F9.5 Events booking** | `GET /events[?type][/:id]` · `POST /:id/book` · fees · **ICS calendar** · share · get-location | F3.2,F9.3 | đặt event + fee + add-to-calendar |
| **F9.6 Courses/Lessons** | `GET /courses[/:id]` · `/lessons/:id[/complete]` · access gating *(độ giàu Tutor: chốt)* | F3.2,F1.10 | duyệt course + lesson player + progress |
| **F9.7 Live Calls** | `GET /live-calls` · join/replay | F3.2 | list + join(live)/replay(recorded) |
| **F9.8 Payment methods** | `GET/POST /payment-methods` (Stripe Customer) | F9.3 | thêm/xoá/set-default thẻ |

---

# PHASE 10 — Notifications & reminders
| Flow | Scope | Deps | Done when |
|---|---|---|---|
| **F10.1 In-app notif** | `GET /notifications` · read-all · delete · types | P1 | list/mark/delete |
| **F10.2 Push send** | FCM/Expo · trigger theo event (new content/event/challenge/community) | F2.5 | nhận push thật |
| **F10.3 Scheduled reminders** | scheduler/cron · session/habit reminders | F5.2 | nhắc theo lịch |

---

# PHASE 11 — Hardening & Cutover
| Flow | Scope | Done when |
|---|---|---|
| **F11.1 Pagination** | cursor cho feed/history/leaderboard/orders (đổi DTO đồng bộ app) | list lớn không tải hết |
| **F11.2 Contract tests** | live response `.parse()` vs `packages/contracts` cho **mọi** endpoint | toàn bộ xanh = app không vỡ |
| **F11.3 Observability + load** | Sentry/metrics · load test · tune rate-limit | dashboard + chịu tải mục tiêu |
| **F11.4 Cutover** | migration cuối · tắt script · **dẹp WP/Laravel/Woo/Tutor/Firestore** | hệ cũ off, hệ mới chạy 100% |
| **F11.5 Go-live** | `EXPO_PUBLIC_API_MODE=live` build store | app store chạy backend mới |

---

## Critical path (xương sống — sai thứ tự là vỡ)
**P0 → P1 (auth+tier) → F6.1 (coins) → P3 (content+CMS) → P5 (practice) → P7/P8 (AI/community) → P9 (payments) → P11 (cutover).**
P2/P4/P10 chèn song song khi P1 xong. **F6.1 coins kéo lên sớm** vì nhiều flow phụ thuộc.

## Nguyên tắc làm từng flow (để không sót/sai)
1. Lift Zod DTO của feature vào `packages/contracts` trước.
2. Tạo bảng Prisma + migration.
3. Code endpoint → trả đúng DTO (snake_case).
4. Authz/tier + idempotency + signed-URL nếu liên quan.
5. **Contract-test** `.parse()` xanh.
6. Chạy app thật (mode live, mock fallback) verify.
7. Tick Done.

## Tài liệu nguồn cho mỗi flow
`FEATURE-DETAIL-1..5` (chi tiết màn) · `API-DOCS` (shape) · ERD (bảng) · `OLD-API-DATA` (data thật) · `PDF-COVERAGE` (gap).
