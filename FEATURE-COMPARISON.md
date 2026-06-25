# Star Magic Healing — Feature-by-feature: OLD (Flutter) ↔ NEW (RN spec)

> Mỗi feature: **OLD** = app Flutter đang chạy thật làm gì · **NEW** = spec mới (PDF 76 màn + design) · **Δ** = thay đổi.
> Verdict: 🆕 net-new · ⬆️ nâng cấp · ≈ gần parity · ⚠️ **OLD giàu hơn — đừng làm mất**.

---

## 1. Splash / Onboarding — ⬆️
- **OLD:** Splash tĩnh (logo + Jerry). Onboarding = **1 màn**, 3 nút: *Existing User / Sign Up / Browse as Guest*. Không có carousel.
- **NEW:** Splash "Welcome to Star Magic" + *Get Started / Watch Intro / I already have an account*. Thêm **carousel 3 màn** (Pause & reflect / Balance / Seek inner power) + Start Free Trial.
- **Δ:** NEW thêm intro carousel + Watch Intro. Guest vẫn giữ. (Onboarding-preferences 5 bước là feature riêng, mục 3.)

## 2. Authentication — ⬆️ (nhiều net-new)
- **OLD:** Login (username/email + pass, **nhớ credential**, **giới hạn 1 thiết bị**, nút Skip). Register **NẶNG** (account + full billing: name/country/state/city/address/postal/phone + T&C). Forgot password (email). **KHÔNG social login, KHÔNG OTP.**
- **NEW:** Login (email **hoặc** phone + pass + **Google + Apple**). Signup **GỌN** (first/last/email/phone/pass/confirm + **Google/Apple** — "hỏi ít, profile điền sau"). **OTP verify (4/6 số, resend 24s)**. Set new password (≥12 ký tự).
- **Δ:** NEW thêm **social login + OTP + signup gọn** (dời billing sang checkout/profile). Cân nhắc giữ "giới hạn thiết bị" của OLD không (PDF không nhắc).

## 3. Onboarding preferences — 🆕 (gần như mới)
- **OLD:** Sau khi mua → dialog "mood/category" + "personal experience" (cá nhân hóa nhẹ) + language picker.
- **NEW:** **5 bước** (Primary Intention → Growth Areas → Journey Stage → Content Interests → Guidance Style) → **nuôi AI recommendation**. Sau signup; user cũ làm khi đăng nhập lần đầu.
- **Δ:** NEW = onboarding chuẩn 5 bước lái AI. OLD chỉ là dialog mood rời rạc.

## 4. Home Dashboard — ⬆️
- **OLD:** Greeting · Continue last meditation · "Unlock Meditations" prompt · dialog mood · grid categories (Light Language/Meditations/Free Healing/High Vibration/Yoga/Playlists/Mystery School/Resources/Blogs) · curated/recommended playlists · recipes · blogs · shorts · upcoming events · "Book Your Free Call" · dialog resume-download.
- **NEW:** Welcome + membership badge + **Magic Score + Coins** + **AI reminder nếu lỡ session**. Sections: Infinity Library grid · Upcoming Live Sessions · **Recommended For You (AI)** · Continue Listening · **Active Challenge** · **Breath Pacer CTA** · **Habit Tracker CTA**.
- **Δ:** NEW thêm coins/score, AI banner, active-challenge, habit, breath ngay trên home. Bỏ "Book Free Call" + mood dialog. Gamified + AI hơn.

## 5. Subscription / Plans / Manage — ⬆️
- **OLD:** Membership Benefits → Plans (nhiều gói WooCommerce, chọn, highlight hồng, **7-day trial**, mua qua **RevenueCat**, guest→register). Post-purchase: dialog category+experience. Manage: Account→Subscriptions (status/next-payment/total/**cancel/reactivate**). **Giá £ GBP.**
- **NEW:** **3 tiers rõ** (Free £0 / Lite £9.99 / Core £33) + feature list + **7-day trial** + **toggle tháng/năm (năm -40%)** + Apple/Google Pay/Stripe. Plan Detail. Manage (Active Plan/Price/Renewal/Payment/**Upgrade**/Update Payment/Cancel).
- **Δ:** NEW chuẩn hóa 3 tier + billing toggle + ma trận feature + Upgrade/Update Payment. OLD = gói Woo rời + dialog mood.

## 6. AI Guide "The Seer" — 🆕 100%
- **OLD:** **KHÔNG có.**
- **NEW:** Choose Guide (5: Blaze/Seraphina/Kira/Oryn/Soleil) · AI Guide Intro · AI Chat (tokens/credits + action cards: recommend meditation/playlist/breathwork, add reminder, create playlist, start session).
- **Δ:** Hoàn toàn mới (Anthropic + WS + coins).

## 7. Meditations / Library / Audio Player — ≈ (OLD đã rất giàu) ⚠️
- **OLD:** Library (search **local**, browse all, sections=playlists) · detail (HTML desc, like, add-to-playlist, save-to-vault) · **Audio player đầy đủ**: play/seek/**speed 0.5–3x**/shuffle/repeat 3-mode/queue/next-prev/auto-advance/**sleep timer**/download-to-vault/like · **listening history** · gating `unlocked` · likes/playlists/vaults ở **Firestore**.
- **NEW:** Meditations Home (Most Liked/Browse All/5 Min/Abundance/Recorded Live/Healing) + search · Content Detail (category/video-audio indicator/teacher/Start/Add-Playlist/Like/Download) · Audio Player (speed/shuffle/repeat/**sleep timer**/queue/add-vault/like/download/**continue from left off**) · **Completion/Reward (Magic Coins earned)**.
- **Δ:** Bộ tính năng gần ngang (OLD đã mạnh). NEW thêm **màn Completion + thưởng coins**, sections rõ hơn. **Search nên server-side + paginated** (OLD đang local). Lưu trữ Firestore→Postgres. Gating đổi từ nhị phân `unlocked` → **theo tier** (free/lite/core).

## 8. Playlists / Vault — ≈ ⚠️
- **OLD:** Curated (read-only) + **My Playlists CRUD** (create/rename/delete-soft/add-remove/reorder, **trash 30 ngày/restore**, unlimited, Firestore) + **Vaults** (downloads, tổ chức theo ngôn ngữ, create/add/remove/rename, **offline sync**, Firestore+device).
- **NEW:** My Playlist/Vault (Liked/My Playlists/Downloaded/Recently Played) · Create (**upload cover**+name) · Detail (delete/**pin**/rename/download/search-within/add-remove track/add-to-queue/add-to-another).
- **Δ:** NEW thêm **cover upload + pin + Recently Played + Liked playlist**. OLD có **trash/restore + vault theo ngôn ngữ** (NEW có thể bỏ). Cơ bản parity; chú ý **đừng mất trash/restore + offline sync** của OLD.

## 9. Breath Pacer — ≈ (OLD đã hoàn chỉnh — đây là gốc app "breathpacer") ⚠️
- **OLD:** **4 practice** (Pyramid/Fire/DNA/Pineal), mỗi cái **settings rất chi tiết** (speed, hold type/duration, sets, recovery, **giọng Jerry**, music 1/2, chimes, skip intro) · session states (waiting/inhale/hold/exhale/recovery/countdown) · "Well Done" + results summary · **lưu routine tùy chỉnh (Hive LOCAL, UUID)** · Pineal toggle trong Fire.
- **NEW:** List **5** (thêm **Custom Timer**) · Pyramid detail (4-step 12-9-6-3 / 2-step 12-6) · settings (speed/giọng Jerry/chimes/music/hold/skip/**save routine**) · Session Active (Get Ready/Inhale/Hold/Exhale/Recovery/set count/play-pause-stop) · Complete (duration/sets/hold/recovery/voice/music/**start again/save**).
- **Δ:** **Gần như y hệt** (OLD đã đủ). NEW thêm preset **Custom Timer**. Quan trọng: **lưu routine OLD=Hive local → NEW=Postgres (sync theo user)**. Cần migrate **nhạc breath + audio giọng Jerry** (asset thật).

## 10. Habit Tracker — 🆕 100%
- **OLD:** **KHÔNG có** (chỉ có "streak" cho meditation).
- **NEW:** Summary (checklist Meditation/Cold Shower/Journaling/Yoga/Reading/Gratitude + Save Today/Create Habit/Ask Guide/Remind Me + progress%/streaks) · Overview (completed/missed/streak/rate + History/Calendar) · Create Habit (name/frequency/reminder) · Detail (streak/momentum/**freeze today**/notes/complete/**magic coins**).
- **Δ:** Hoàn toàn mới.

## 11. Challenges — ⬆️ (OLD sơ sài)
- **OLD:** "Infinity Challenges" — **3 tier (7/13/27-day)**, mỗi cái = danh sách audio mỗi ngày, tap để nghe. **KHÔNG track hoàn thành, KHÔNG reward/badge.**
- **NEW:** Suggestions (tabs All/Active/Completed; Healing 14 Days, 24-Day Detox) · Detail (progress 3/14, %, **day grid**, daily content, **rewards history**, Start/Continue) · Challenge Day (search, content, **Mark Complete**) · Complete Day (Day X Completed, **Magic Coins**, View Progress).
- **Δ:** NEW thêm **enroll + track hoàn thành từng ngày + reward/coins + progress grid + tabs**. Nâng cấp lớn.

## 12. Nutrition / Meal Tracker — ⬆️ (recipes giữ, meal-tracker mới)
- **OLD:** "High Vibration Nutrition" = **chỉ recipes** (search/filter category, detail: ingredients/method/servings/prep-time, text). **KHÔNG meal log, KHÔNG macro.**
- **NEW:** Nutrition Home (categories Detox/Immune/Anti-Inflammatory/High Protein/Breakfast/Lunch/Dinner) · Detail (portions/prep/calories/difficulty/ingredients/method/profile/**Add to Meal Log**) · **Meal Tracker** (calorie goal/kcal left/today's meals/macros P-C-F/Add Meal/Set Calories) · Log Intake (food/type/cal/P/C/F + future AI speak/photo).
- **Δ:** Giữ recipes (content) + thêm cả **Meal Tracker** (log + macro + goal) net-new.

## 13. Exercise / Yoga — ⬆️
- **OLD:** Yoga (list, search, Vimeo, **không level, không track, không gating**). Exercise (list, search, **level Beginner/Inter/Advanced**, Vimeo, không track).
- **NEW:** Exercise (tabs level, cards Cardio/Strength/HIIT/Marathon, detail: level/desc/duration/benefits/**Start/Mark Complete**) · Cosmic Yoga (cards Deep Sleep/Arthritis/Cosmic Mother/Chakra, detail + **Mark Complete**).
- **Δ:** NEW thêm **detail page + Mark Complete (progress)** cho cả hai. Gating theo tier (Lite=selected, Core=full).

## 14. Community — 🆕 100%
- **OLD:** **KHÔNG có.**
- **NEW:** Feed (tabs, post: user/time/category/title/text/likes/comments/**report-block**) · Comments (reply/like) · **Create Thread** (topic/text/photo) · My Posts (edit/delete) · Report (reasons + moderation-ready).
- **Δ:** Hoàn toàn mới (gated Core tier).

## 15. Blog — ≈
- **OLD:** Grid (search, paginated) · detail (HTML + embed Vimeo/YouTube/Bunny). Không like/save.
- **NEW:** List (search, cards title/category/excerpt/image/View) · Detail (content + **Share/Save**).
- **Δ:** Gần parity, NEW thêm **Share + Save**. Content migrate vào CMS.

## 16. Profile / Settings — ⬆️
- **OLD:** Account (name + Infinity status, **details readonly**, orders, addresses, subscriptions, logout). Settings rải trong drawer. Không bio/avatar/coins.
- **NEW:** Profile (photo/name/membership/location/bio/**Magic + Star Coins**) · sections Edit/Change Guide/My Posts/Change Password/Push Notifications/Privacy/Terms/Get Help/FAQ/Watch Intro/**premium upsell** · Edit (photo/bio/email/phone/country/city/location/Delete) · Change Password.
- **Δ:** NEW thêm **avatar/bio/location sửa được, coins, Change Guide, My Posts, Push prefs, Get Help, upsell**. OLD nặng commerce (orders/addresses), readonly.

## 17. Coins / Leaderboard — ⬆️ (coins net-new)
- **OLD:** **KHÔNG coins.** Leaderboard "Top 20 Meditators" (podium + list, score="transmissions", **global, read-only, không tab**).
- **NEW:** **Magic Coins** (balance/earn history/how-to-earn) + **Star Coins** (đồng tiền THỨ 2, "phân biệt rõ") · Leaderboard (**tabs Today/Week/All Time**, rank/score, **highlight bản thân**).
- **Δ:** NEW thêm **2 loại coin (mới)** + leaderboard tabs + self-highlight.

## 18. Notifications — ≈
- **OLD:** List (filter All/Info/Promo, **tự mark-all-read khi mở**, expandable, click-link, delete, FCM, sent-time).
- **NEW:** List (Mark all read [thủ công], types: Session/Event reminder, Challenge progress, New content, Subscription update, Community reply).
- **Δ:** Gần parity. NEW có type cho feature mới (challenge/community). Cả hai FCM.

## 19. Events / Cart / Checkout — ⬆️
- **OLD:** Events (group theo tháng, search, filter category, **timezone selector**, **subscribe-calendar .ics**, Zoom trong HTML, Book→cart, qty=1) · Cart (remove, qty event, coupon, subtotal-discount-total, **không VAT**) · Checkout (full billing, **Stripe sheet + Google Pay**, place order). Giá £.
- **NEW:** Events List (search, filters Healing/Protection/Clarity/Spirit/Online/In-person/Date Range) · Detail (host/type/location/timezone/price/**available spaces**/what-you'll-experience/who-for/what-to-bring/**Add to Calendar Google-Apple-Outlook**/Book-Cart/**Get Location**/**Share**) · Cart (qty/**VAT-tax**/total) · Checkout (subtotal/**service fee**/**platform fee**/**discount-Star Coins redeem**/total/Card+Apple-Google Pay) · Success.
- **Δ:** NEW thêm **filters phong phú, detail giàu (spaces/what-to-bring/share/get-location), VAT/platform-fee/Star-Coins-redeem, multi-calendar**. OLD đã có .ics + Stripe.

## 20. Courses / Workshops / Live Calls — ⚠️ (OLD GIÀU hơn PDF) + 🆕 Live Calls
- **OLD:** Courses qua **Tutor LMS** (browse/search, detail tabs Info/Resources, progress bar, lesson list, **Lesson Player đầy đủ**: video Vimeo/YouTube/HLS, **Mark Complete/Prev-Next/Notes/Discussion/Resources tabs**) · Premium courses (Digital FT1/FT2, Healing Training = landing + **purchase**) · Workshop Resources (audio/video theo workshop, **role-gated**) · **Live Calls = không có UI riêng** (event có zoom_url → link qua email). Gating: role/membership/**purchase**/Tutor.
- **NEW:** Courses gộp vào Library/Advanced Spiritual Teachings (PDF **mô tả nhẹ**) · **Live Membership Calls** (Frequency Spa/Live Meditation/Fearless Focus, **join/replay**) — surface rõ · Workshops (included/subscription/share).
- **Δ:** ⚠️ **OLD courses RẤT giàu** (Tutor LMS + lesson player + notes/discussion/progress) còn PDF mới mô tả sơ. **Cần quyết giữ bao nhiêu độ giàu đó.** NEW thêm **Live Membership Calls** rõ ràng (join/replay).

---

## Tổng kết — 3 nhóm
| Nhóm | Feature | Ý nghĩa build |
|---|---|---|
| 🆕 **Net-new (OLD chưa có)** | AI Seer · Community · Habit Tracker · Meal Tracker (log) · 2 loại Coins · Onboarding 5-bước | Phần xây mới hoàn toàn, nhiều nhất |
| ⬆️ **Nâng cấp** | Auth (social+OTP) · Subscription (3 tiers) · Challenges (tracking+reward) · Home (gamify+AI) · Leaderboard (tabs) · Profile (avatar/bio/coins) · Events (filters/VAT/calendar) · Exercise-Yoga (mark complete) | Có nền OLD, mở rộng theo PDF |
| ⚠️ **OLD giàu hơn — đừng làm mất** | **Breath Pacer** (4 practice + settings đầy đủ) · **Courses/Lessons** (Tutor LMS + lesson player + notes/discussion/progress) · **Playlists/Vault** (trash-restore + offline + vault theo ngôn ngữ) · **multi-language** | Đừng "rebuild" làm rớt tính năng cũ |

## Quyết định cần chốt (lộ ra từ so sánh)
1. **Courses**: giữ độ giàu Tutor-LMS (lesson player + notes + discussion + progress) tới đâu? PDF mô tả nhẹ hơn OLD nhiều.
2. **Multi-language**: OLD có (English/Spanish + per-language meditations + vault theo ngôn ngữ). PDF chỉ nói "currency variable cho localization". Giữ đa ngôn ngữ?
3. **Breath routines**: chuyển lưu local→Postgres (sync theo user) — xác nhận.
4. **Vault theo ngôn ngữ + trash/restore**: giữ như OLD hay đơn giản hóa?
5. **Giới hạn 1 thiết bị** (OLD có): giữ không?
