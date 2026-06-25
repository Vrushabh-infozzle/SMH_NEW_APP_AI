# Feature Detail — Batch 5: Events/Cart/Checkout · Courses/Lessons/Live Calls · Blog · Profile/Settings · Support

> Format: màn · field/control · action · API · gating · OLD↔NEW · edge.

---

# A. EVENTS — ⬆️

## A1. Events List
- **UI:** title "Star Magic Events" · Search · **Filters:** All · Healing · Protection · Clarity · Spirit · Online · In-person · Date Range.
- **Card:** Event title · Location/Online · Date/time · **Price per person** · Event type · CTA View Details.
- **API:** `GET /events?type=` → `{events:[{id,title,host:{name,avatar,role?},date,time,price,image,location,about,spots_left,type,agenda:[{title,duration}]}]}`.
- **OLD↔NEW:** OLD group theo tháng + filter category + timezone selector. NEW filters phong phú hơn (healing/protection/online/in-person/date range).

## A2. Event Detail
- **Hiển thị:** Event title · Hosted by · Event type · Location/Online · Date · Time · **Timezone** · Price · **Available spaces** · About · **What you'll experience** · **Who this is for** · **What to bring/prepare** · T&C.
- **Actions:** **Add to Calendar** (Google/Apple-iCal/Outlook 365/Outlook Live = ICS) · **Book Now / Add to Cart** · **Get Location** (event vật lý) · **Share Event**.
- **API:** `GET /events/:id`.
- **OLD↔NEW:** OLD có .ics subscribe + Zoom link (trong HTML) + add-to-cart. NEW thêm **available spaces · what-to-bring · who-for · Get Location · Share · multi-calendar**.

## A3. Book → Cart
- `POST /events/:id/book` → `{id,event_id,event_title,date,image,ticket_price,fees:[{label,amount}],total,status}`.

---

# B. CART & CHECKOUT — ⬆️

## B1. Cart
- **UI:** Event/Product title · Short description · **Quantity** (nếu áp dụng) · Price · **VAT/tax** (nếu có) · Total · CTA Checkout.
- **Actions:** remove · adjust qty (event) · **Add Coupon**.
- **API:** `GET /cart` → `{items:[{id,title,subtitle,price,qty,image}]}` · `POST/DELETE /cart/items` (gap CRUD).

## B2. Checkout
- **Hiển thị:** Order summary · Subtotal · **Service fee** (£4.50) · **Platform fee** (nếu có) · **Discount / Star Coins redemption** · Total.
- **Payment:** Debit/Credit Card (Stripe) · Apple Pay / Google Pay.
- **CTA:** Place Order.
- **API:** `POST /orders` req `{items:[{id,qty}], coupon?, star_coins_redeem?}` → order. Stripe payment_intent. Webhook `/webhooks/stripe` → mark paid + unlock + grant.
- **OLD↔NEW:** OLD: subtotal-discount-total, **không VAT/platform fee**, Stripe sheet + Google Pay, coupon. NEW thêm **VAT + platform fee + Star Coins redeem**.

## B3. Checkout Success
- "Booking Confirmed — You'll receive details by email and in your app." · Go to Home · View Order · **Add to Calendar**.

---

# C. COURSES / LESSONS / WORKSHOPS / LIVE CALLS — ⚠️ (OLD GIÀU hơn PDF) + 🆕 Live Calls

> ⚠️ **Quyết định lớn:** OLD có **Tutor LMS + Lesson Player đầy đủ** (notes/discussion/progress) — PDF mô tả nhẹ hơn nhiều. Cần chốt giữ tới đâu.

## C1. Courses (Digital Courses / Advanced Spiritual Teachings)
- **OLD:** browse/search · detail tabs **Info/Resources** · progress bar + stats · lesson list theo topic · access gating (role/membership/**purchase**/Tutor) · premium course = landing + purchase.
- **NEW (PDF nhẹ):** gộp trong Library/Advanced Spiritual Teachings · CTA xem/mua.
- **API:** `GET /courses` → `{courses:[{id,title,instructor,cover,lesson_count,duration_label,progress,description}]}` · `GET /courses/:id` → `{course{...},modules:[{id,title,lessons:[{id,title,duration_label,video_url,completed}]}]}`.

## C2. Lesson Player (OLD rất đầy đủ)
- **OLD:** video (Vimeo/YouTube/HLS) · **Mark Complete** · Prev/Next · tabs **Overview/Resources/Notes/Discussion** · "Up Next".
- **API:** `GET /lessons/:id` · `POST /lessons/:id/complete`. (Notes/discussion = gap nếu giữ.)
- **Quyết định:** giữ **Notes + Discussion + Resources tabs** của OLD không? (nhiều việc) hay chỉ video + Mark Complete + progress?

## C3. Workshop Resources
- **OLD:** materials theo workshop (audio/video/Bunny collection), **role-gated** (vd `lemurian_workshop_participant`), purchase để mở. → giữ dạng content + access rule theo `resource_role_permission`.

## C4. Live Membership Calls 🆕
- **UI:** list: Frequency Spa · Live Meditation · Fearless Focus · card: Title · Type · Date/time · CTA **Join / View Details / Add to Calendar**.
- **Detail:** Title · **Live/recorded label** · Time · Description · **Join button (nếu live)** · **Replay button (nếu recorded)**.
- **API (gap):** `GET /live-calls` → `[{id,title,type,starts_at,join_url,replay_url,is_live}]`.
- **OLD↔NEW:** OLD không có UI riêng (event+zoom_url qua email). NEW = surface rõ join/replay. Live = Zoom/external link; replay = Bunny/Vimeo.

---

# D. BLOG — ≈

## D1. Blog List
- title "Blog" · Search · card: Blog title · Category · Short excerpt · Image · CTA View.
- **API:** `GET /blog` → `{posts:[{id,image,title,category,read_time,excerpt,author:{name,role,avatar},body:[string],featured?}]}` (paginated — data thật 113/6 trang).

## D2. Blog Detail
- Title · Image/video (Vimeo/YouTube/Bunny embed) · Article content (HTML) · **Share** · **Save**.
- **API:** `GET /blog/:id` · `POST /blog/:id/save` (gap).
- **OLD↔NEW:** gần parity; NEW thêm Share/Save rõ.

---

# E. PROFILE / SETTINGS — ⬆️

## E1. Profile
- **Hiển thị:** Profile photo · Name · Membership status · Location · Bio · **Magic Coins** · **Star Coins**.
- **Sections — General:** Edit Profile · **Change Guide** · **My Posts** · Change Password · **Push Notifications**.
- **Other:** Privacy Policy · Terms & Conditions · Get Help · FAQ · Watch Intro.
- **Premium upsell card:** "Unlock Premium — Get unlimited access" · CTA Subscribe.
- **API:** `GET /me` → `{id,name,email,avatar,membership,stats:{streak,sessions,minutes,coins}}` (+ star_coins, bio, location).

## E2. Edit Profile
- **Fields:** Remove/Upload Photo · Full Name · Bio · Email · Phone · **Country · City · Location** · CTA Save & Continue · **Delete Account**.
- **API:** `PUT /me` req `{name?,bio?,email?,phone?,country?,city?,location?,avatar?}`.
- **OLD↔NEW:** OLD account **readonly** + nặng commerce (orders/addresses). NEW cho sửa avatar/bio/location + push prefs + change guide.

## E3. Change Password
- Current Password · New Password · Confirm · helper ≥12 ký tự · CTA.
- **API:** `POST /me/change-password` → 204.

## E4. Delete Account
- Modal "Are you sure? Deleting your account is permanent…" · Cancel · Confirm.
- **API:** `DELETE /me` → 204 (cascade + revoke).

---

# F. SUPPORT — ⬆️

## F1. FAQ
- Categories: Membership & Billing · App Access · Meditation & Content · Events · Technical Support · Account & Privacy · mỗi item accordion expand/collapse.
- **API:** `GET /support/faq` → `{items:[{category,q,a}]}`.

## F2. Get Help 🆕(gap)
- **Fields:** Full Name · Email · **Department** (Tech Support/Account Issue/Billing/Application Issue/Event) · Write Message · CTA Submit.
- Backend lưu **device/app data** (device type/OS/app version/user id/timestamp).
- **API (gap):** `POST /support/tickets {department,message}` (+ device_info server-side).
- **OLD↔NEW:** OLD = Contact Us (Gravity Forms). NEW = ticket có department + capture device.

## F3. Terms / Privacy
- Layout sạch, **không lorem ipsum** (PDF). `GET /support/legal/:kind` → `{title,updated,sections:[{heading,body}]}`.

---

## Quyết định batch này
1. **Courses richness:** giữ Tutor-LMS Lesson Player (Notes/Discussion/Resources/Progress) tới đâu? (PDF nhẹ hơn OLD nhiều).
2. **Live Calls:** Zoom external + replay Bunny/Vimeo — xác nhận nguồn.
3. **Checkout:** VAT + platform fee có thật không (tùy luật/biz)? Star Coins redeem tỷ lệ?
4. **Workshop access:** giữ role-permission kiểu OLD (`resource_role_permission`) hay đơn giản theo tier?
5. **Profile:** giữ Orders/Addresses (commerce) của OLD ở đâu trong NEW (PDF không có màn Orders riêng)?
