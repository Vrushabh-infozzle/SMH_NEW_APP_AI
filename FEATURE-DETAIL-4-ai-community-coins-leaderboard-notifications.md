# Feature Detail — Batch 4: AI Seer · Community · Coins · Leaderboard · Notifications

> Format: màn · field/control · action · API/WS · gating · OLD↔NEW · edge.
> ⚠️ Phần lớn batch này 🆕 net-new (OLD chưa có).

---

# A. THE SEER (AI Guide) — 🆕 100% · WebSocket

## A1. Choose Your Guide
- **UI:** title "Choose Your Guide" · sub "Select the energy and style of guidance… You can change this later." · 5 guide:
  - **Blaze** — Direct, grounded and clear
  - **Seraphina** — Gentle, intuitive and nurturing
  - **Kira** — Expansive and exploratory
  - **Oryn** — Structured and focused
  - **Soleil** — Uplifting and radiant
  - CTA: Select · Continue · Skip.
- **API:** `GET /guides` → `{guides:[{id,name,role,blurb,avatar}]}`; chọn lưu vào `onboarding_answers.guide_id` (đổi sau ở Profile→Change Guide).
- **Note:** PDF dùng 5 tên này; bản RN hiện brand "The Seer" → **chốt: guide persona = style, "The Seer" = tên trợ lý** (hoặc đổi). 

## A2. AI Guide Intro
- "Connect with your Guide — Your guide can help you explore content, find sessions, answer simple questions and recommend practices based on your journey." · CTA Get Started.

## A3. AI Chat
- **Header:** Guide Name · **Tokens/credits** (số coin còn).
- **Input:** "Type your thoughts here…"
- **Chat:** bong bóng user/assistant; assistant **stream từng chữ**.
- **Action cards trong chat (UI giờ, backend sau):** Recommend meditation · Recommend playlist · Suggest breathwork · Add reminder · Create playlist · Start session.
- **WS protocol:**
  ```
  connect WS (JWT) → subscribe ai:token | ai:done | ai:error
  send 'ai:message' { conversation_id?, text }
  server: reserve 1 coin (ledger txn; ai:error 'insufficient_coins' nếu hết)
        → Anthropic stream → 'ai:token'{chunk} … → 'ai:done'{message_id, coins_balance}
          (refund coin nếu upstream lỗi)
  ```
- **Storage:** `conversations` + `ai_messages` (persist lịch sử). Coins trừ **server-authoritative** (không tin client).
- **Gating:** mỗi lượt tốn **Magic Coins** (hoặc tokens). Hết coins → prompt recharge. (Có thể giới hạn theo tier.)
- **Edge:** rate-limit + prompt safety/moderation (chống abuse/cost). Cancel stream giữa chừng.
- **OLD↔NEW:** 🆕 OLD hoàn toàn không có AI. (App mới hiện mock stream client-side → thay bằng WS thật.)

---

# B. COMMUNITY — 🆕 100% (gated Core tier)

## B1. Community Feed
- **Header:** User name + membership badge.
- **Input:** "What's on your mind?" (→ tạo post/thread).
- **Tabs (category):** All · Healing · Protection · Clarity · Spirit.
- **Post card:** User name · Time · Category · Post title · Post text · Likes · Comments · **Report / Block**.
- **API:** `GET /community/stories` · `GET /community/feed` → `{posts:[{id,author:{name,avatar},tag,time_ago,text,image|null,likes,comments,liked}]}` · pagination (cursor).

## B2. Comments (thread)
- Hiện comments + replies · Input "Type your thoughts here…" · Actions **Reply · Like**.
- **API:** `GET /community/posts/:id` → `{post{...}, comments:[{id,author,time_ago,text,likes}]}` · `POST /community/posts/:id/comments {text}` · `POST /community/posts/:id/like`.

## B3. Create Thread 🆕(gap so mock)
- Thread Topic · Write Thread · **Upload Photo** · CTA Post Thread.
- **API (gap):** `POST /community/posts {category,title,body,image?}` (ảnh qua Bunny).

## B4. My Posts
- Danh sách post của user · **Edit Post · Delete Post**.
- **API (gap):** `GET /community/me/posts` · `PATCH/DELETE /community/posts/:id`.

## B5. Report Post
- Reasons: Nudity · Offensive Language · Spam · Someone Else · Other (+ Additional comment) · Submit.
- **API:** `POST /community/posts/:id/report {reason,comment?}` → `204`. → vào **moderation queue** (`reports`).
- **Yêu cầu PDF:** "Community needs moderation-ready UI" → cần admin xử lý report + **Block user** (`blocks`).
- **Stories:** lifecycle 24h (tạo/expire) — gap.

---

# C. COINS — 🆕 (2 LOẠI tiền)

## C1. Magic Coins
- **UI:** Magic Coins balance · **Earn history** · **How to earn** (entries: Completing rituals · Morning stretch · Meditation · Reading · Gratitude practice).
- **API:** `GET /coins/wallet` → `{balance,currency:'MGC',weekly_earned}` · `GET /coins/history` → `{transactions:[{id,title,detail,when,amount,kind:'earn'|'spend',icon}]}` · `GET /coins/earn-rules` · `GET /coins/day-complete` → `{eyebrow,title,message,coins_earned}`.

## C2. Star Coins 🆕(gap — đồng tiền THỨ 2)
- **UI:** Star Coins balance · Earn history · How to earn. PDF: **"Make the difference between Magic Coins and Star Coins very clear."**
- **Dùng:** **redeem ở checkout** (Discount / Star Coins redemption).
- **Mô hình:** chung `coin_accounts`/`coin_ledger` với cột `currency(magic|star)`.
- **Phân biệt (đề xuất, cần bạn chốt):** *Magic Coins* = kiếm qua hoạt động (ritual/meditation/habit/challenge) → dùng cho Seer/unlock nhẹ. *Star Coins* = thưởng cao cấp / mua / loyalty → **giảm giá khi mua event/sản phẩm**.
- **Ledger:** append-only, `idempotency_key`, `balance_after`; earning triggers từ activity (habit done, challenge day, session complete, daily login…).

---

# D. LEADERBOARD — ⬆️

- **UI:** tabs **Today · This Week · All Time** · list: Rank · User · Score · **current user highlighted**.
- **API:** `GET /leaderboard?period=today|week|all` → `{entries:[{rank,name,avatar,points,is_me}]}`.
- **Logic:** points tính từ `activity_log` (sessions/coins/streak) + ranking job theo period.
- **OLD↔NEW:** OLD "Top 20 Meditators" **global, read-only, không tab, score=transmissions**. NEW thêm **tabs + highlight bản thân**. PDF: "motivating, not harshly competitive."

---

# E. NOTIFICATIONS — ≈

- **UI:** title "Notifications" · **Mark all as read** (thủ công) · types: **Session reminder · Event reminder · Challenge progress · New content · Subscription update · Community reply**.
- **Item:** image · subject · message (expandable) · button/link · sent_at · delete.
- **API:** `GET /notifications` → `{notifications:[{id,title,body,time,icon,read}]}` · `POST /notifications/read-all` · `DELETE /notifications/:id`.
- **Push:** FCM/Expo; click → route in-app. **Scheduled reminders** (session/habit) cần scheduler (gap).
- **OLD↔NEW:** OLD **tự mark-all-read khi mở** + filter Info/Promo. NEW mark thủ công + types theo feature mới (challenge/community). Tránh copy "property/investment" (PDF cấm).

---

## Quyết định batch này
1. **Magic vs Star Coins**: chốt rõ cách kiếm + cách dùng từng loại (đề xuất ở C2).
2. **Seer**: tốn coins/lượt = bao nhiêu? giới hạn theo tier? lưu lịch sử chat bao lâu?
3. **Community gating**: chỉ Core mới post/comment? guest/free chỉ xem?
4. **Moderation**: cần admin panel xử lý report + block — phạm vi tới đâu?
5. **Guide persona vs "The Seer" branding**: chốt tên hiển thị.
