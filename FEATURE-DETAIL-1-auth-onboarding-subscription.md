# Feature Detail — Batch 1: Auth · Onboarding · Subscription

> Mổ xẻ build-ready: từng màn · field/control · action · API (request/response) · gating · OLD↔NEW · edge case.
> API shape lấy từ `API-DOCS.md`; data thật cũ từ `OLD-API-DATA.md`.

---

# A. AUTHENTICATION

## A1. Splash / Welcome
- **Mục đích:** điểm vào, chọn hướng.
- **UI:** logo + "Welcome to Star Magic" + sub "Your personalized healing journey starts here." · 3 nút: **Get Started** (→ A2 carousel) · **Watch Intro** (mở video intro) · **I already have an account** (→ A4 login).
- **OLD↔NEW:** OLD chỉ 1 màn 3 nút (Existing/Sign Up/Guest). NEW thêm Watch Intro + đưa Guest vào sau (xem Guest flow).
- **API:** none (tĩnh). Khi mở app → ngầm `POST /auth/guest` để có token guest (xem Guest).

## A2. Intro Carousel (3 màn)
- **Nội dung:** (1) *Pause and reflect* — "Start your journey towards healing, clarity and inner balance." (2) *Balance your mind, body and energy* — "Explore meditations, breathwork, light language, yoga and spiritual teachings." (3) *Seek your inner power* — "Build daily rituals, join live sessions and receive personalized guidance."
- **UI:** swipe ngang · Next/Previous · **Skip** · cuối: **Start Your Free Trial** (→ A3 sign up).
- **OLD↔NEW:** 🆕 OLD không có carousel.
- **API:** none.

## A3. Sign Up
- **UI fields:** First Name · Last Name · Email · Phone · Password · Confirm Password.
- **Nút:** Sign Up · **Continue with Google** · **Continue with Apple** · link "Already have an account? Sign In".
- **UX rule (PDF):** hỏi tối thiểu — **KHÔNG** hỏi avatar/bio/country/city upfront (điền sau ở Profile). *(Khác OLD: OLD bắt nhập full billing address lúc đăng ký.)*
- **Validation:** email hợp lệ · password ≥12 ký tự (chữ hoa/thường/số/ký hiệu) · confirm khớp · phone số.
- **API:** `POST /auth/register`
  - req `{ first_name, last_name, email, phone, password }`
  - resp `{ access_token, refresh_token, user:{ id, name, email, avatar_url?, membership:'free' } }`
  - sau đó → **A5 OTP** (verify email/phone) → **B onboarding**.
- **Social:** xem A8.
- **Edge:** email trùng → 409 `{message:"Email already in use"}` → gợi ý đăng nhập/Forgot.

## A4. Login
- **UI:** **Email hoặc Phone** · Password. Nút: Login · Continue with Apple · Continue with Google. Link: Forgot Password · Don't have an account? Sign up now.
- **API:** `POST /auth/login`
  - req `{ identifier (email|phone), password }`
  - resp = SessionDto như trên (membership theo subscription thật).
- **OLD↔NEW:** OLD = username/email + pass, **nhớ credential** + **giới hạn 1 thiết bị** (dialog chọn thiết bị giữ lại). NEW thêm phone-login + Google/Apple. *(Quyết định #5: giữ 1-device-limit không.)*
- **Migration (password user cũ):** nếu chọn **lazy** → user-chưa-migrate: gateway verify 1 lần qua Laravel `/login` cũ → tạo trong Postgres → cấp token. Nếu **reset** → user cũ phải Forgot Password lần đầu.
- **Edge:** sai pass → 401 `{message}` (map `auth`). Tài khoản chưa verify OTP → ép sang A5.

## A5. OTP Verification 🆕
- **UI:** "Enter the code — We have sent a verification code to your email/phone." · ô **4 hoặc 6 số** · nút Continue · "You can request the code again in 24 seconds" (resend countdown).
- **API:**
  - `POST /auth/verify-otp` req `{ identifier, code }` → `{ ok:true }` (+ đánh dấu verified).
  - `POST /auth/resend-otp` req `{ identifier }` → `{ ok:true }`.
- **Cần:** provider email/SMS thật (SMTP + Twilio/Vonage) — ⚠️ hạ tầng mới.
- **OLD↔NEW:** 🆕 OLD không có OTP.

## A6. Forgot Password
- **UI:** Email hoặc Phone · Continue.
- **API:** `POST /auth/forgot-password` req `{ identifier }` → `{ ok:true }` (gửi OTP/link). → A5 (verify) → A7.

## A7. Set New Password
- **UI:** Password · Confirm Password · helper "≥12 ký tự, hoa/thường/số/ký hiệu" · Continue.
- **API:** `POST /auth/reset-password` req `{ identifier, code, new_password }` → `{ ok:true }` → về login.

## A8. Social Login (Google / Apple) 🆕
**Luồng (native ID token → JWT của mình):**
```
App lấy ID token gốc:  Google (@react-native-google-signin)  /  Apple (expo-apple-authentication)
→ POST /auth/google  hoặc  /auth/apple   { id_token }
→ Gateway verify ID token (JWKS Google/Apple): chữ ký + aud + iss + exp → lấy sub + email
→ tra auth_identities (provider, provider_uid=sub):
     có → user đó · chưa → tìm theo email để LINK · không có → tạo user mới
→ cấp access + refresh JWT  (SessionDto)
```
- **Apple lưu ý:** bắt buộc trên iOS nếu có Google; **chỉ trả name/email LẦN ĐẦU** (phải lưu ngay); email có thể là private relay.
- **Account linking:** user (email+pass, kể cả migrate từ Woo) sau bấm Google cùng email → **gộp 1 tài khoản**, không tạo trùng.
- **Better Auth** lo verify + linking (plugin sẵn).

## A-cross. Token / Session / Guest
- **Token:** access JWT ~15p `{sub, tier, is_guest, exp, jti}` + refresh ~30–90 ngày (DB, rotation + reuse-detection). App lưu `sm.access`/`sm.refresh` (SecureStore) + interceptor 401→refresh→retry.
- **Guest:** mở app → `POST /auth/guest` → token tier=`guest`. Guest xem được free/preview, search, plans, events; **không** save/playlist/community/AI. Khi signup/login mà đang cầm guest token → **merge** data guest (onboarding, recently played) vào tài khoản mới.
- **Logout:** revoke refresh family.

---

# B. ONBOARDING (5 bước) — 🆕 (OLD chỉ có dialog mood rời rạc)

> Chạy **sau khi tạo tài khoản**; **user cũ cũng làm khi đăng nhập lần đầu**. Answers **nuôi AI recommendation + cá nhân hóa home**. Cho phép sửa lại sau ở Profile.
> Lấy cấu hình từ `GET /onboarding/config` (options) + `GET /guides`. Nộp `POST /onboarding`.

| Bước | Màn | Chọn | Options |
|---|---|---|---|
| 1 | **Primary Intention** (multi-select) | 1+ | Healing & Release · Reducing Stress & Finding Calm · Energy & Vitality · Clarity & Focus · Purpose & Manifestation · Deep Spiritual Advancement |
| 2 | **Growth Areas** (multi) | nhiều | Purpose · Health & Body · Abundance & Finance · Relationships · Sleep/Relaxation · Mind & Emotions · Expanded Consciousness · Energy Centers · Shadow Work · Spiritual Guidance |
| 3 | **Journey Stage** (single) | 1 | Just Beginning · I've Started Exploring · I Have a Regular Practice · I'm Deep in the Work |
| 4 | **Content Interests** (multi) | nhiều | Meditations · Light Language · Breathwork · Spiritual Teachings · Yoga · Exercise · Nutrition · Live Events |
| 5 | **Guidance Style** (single) | 1 | Gentle & Calming · Direct & No B.S. · Wise & Mystical · Structured & Coaching · Uplifting & Joyful |

- **Guide selection** (màn 17, gắn với guidance style): chọn 1 trong **5 guide** Blaze/Seraphina/Kira/Oryn/Soleil (đổi sau được). → quyết định persona "The Seer".
- **API:** `POST /onboarding` req `{ intentions[], growth_areas[], journey_stage, content_interests[], guidance_style, guide_id }` → `{ ok:true }`.
- **Tác dụng:** lưu `onboarding_answers` → service recommendation dùng để xếp "Recommended For You" trên Home + gợi ý của Seer.
- **Edge:** cho phép skip từng bước? PDF cho "Previous/Next/Finish" — nên cho lưu dở + sửa sau.

---

# C. SUBSCRIPTION (3 tiers) — ⬆️ (OLD = gói Woo rời, NEW chuẩn hóa)

## C1. Choose Your Plan
- **UI:** 3 thẻ plan:
  | Plan | Giá | Gồm (rút gọn) |
  |---|---|---|
  | **Free Membership** | £0/tháng | giới hạn meditations · selected light language · partial Mystery School · 1 free healing · search · view events |
  | **Infinity Lite** | £9.99/tháng | meditations · light language · breath pacer · selected yoga · selected exercise · event chat for purchased events |
  | **Infinity Core / Infinity Membership** | £33/tháng | tất cả Lite + full Mystery School · cosmic yoga · exercise · **habit tracker** · live weekly calls · event discounts · **community** |
- **CTA:** Start 7-Day Free Trial · Subscribe Now · Continue.
- **API:** `GET /plans` → `{ plans:[{id,name,price_label,period,features:[{label,included}],highlighted}] }`.
- **Quan trọng (PDF):** **currency là biến** (không trộn £/$), sẵn sàng auto-localize theo vùng.

## C2. Plan Detail
- **UI:** badge "7 Days Free Trial" · feature list · **Billing toggle: Monthly | Yearly (Save 40%)** · CTA Subscribe · footer "Auto-renewable. Cancel anytime. By continuing you agree to Privacy & T&C."
- **Payment options:** **Apple Pay / Google Pay** (IAP) · Debit/Credit (Stripe) — *"thiết kế để hỗ trợ IAP Apple/Google và Stripe nơi hợp lệ"*.
- **Flow mua:** digital sub = **IAP qua RevenueCat** → entitlement → set `membership`. (Stripe chỉ cho hàng/dịch vụ thật như event.)
- **API:** mua qua RevenueCat SDK (client) → **webhook `/webhooks/revenuecat`** cập nhật `subscriptions` + `membership` → app `/auth/refresh` để token có tier mới.

## C3. Manage Subscription
- **UI hiển thị:** Active Plan · Price · Renewal Date · Payment Method · Plan Details · **Upgrade Plan** · **Update Payment** · **Cancel Subscription**.
- **API:** `GET /subscription/manage` → `{ plan, renews_on, price_label, status:'active'|'past_due'|'cancelled', perks[], details:[{label,value}] }`.
- **OLD↔NEW:** OLD = Account→Subscriptions (status/next-payment/total/cancel/reactivate), object **WooCommerce Subscription** thật (£, yearly Infinity £330). NEW thêm **Upgrade + Update Payment** rõ ràng. Cancel → RevenueCat/Woo cancel URL.

## C-gating. Ma trận tier (server-authoritative)
- Token mang `tier` (guest/free/lite/core) → **route guard** (vd `/community/*`→core, `/breath/*`→lite, `/habits/*`→core).
- Content có `tier_required` → item không đủ quyền: trả **`locked:true` + không kèm `audio_url`** (signed URL chỉ cấp khi đủ quyền).
- Nguồn tier = `subscriptions` (cache vào token); mua xong webhook cập nhật + app refresh.
- Ma trận đầy đủ (guest/free/lite/core × feature) ở `PDF-COVERAGE.md` — **để config-driven** trong DB.

---

## Quyết định lộ ra ở batch này
1. **Password user cũ:** reset hết (sạch) vs lazy-verify-qua-Woo (giữ pass). → ảnh hưởng A4 migration.
2. **1-device-limit** (OLD có): giữ không?
3. **OTP qua email, SMS, hay cả hai?** → cần provider (SMTP / Twilio).
4. **Đa ngôn ngữ** ở onboarding/content (OLD có EN/ES): giữ không?
5. Onboarding có cho **skip** từng bước không?
