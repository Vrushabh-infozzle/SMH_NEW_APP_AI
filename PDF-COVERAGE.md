# SMH App Prompt (PDF spec) — coverage vs our map

> Compares the 76-screen product spec (`SMH_APP_Prompt.pdf`) against our API/flow map
> (`API-DOCS.md` + `BACKEND-FLOWS.md`). ✅ covered · ⚠️ partial/under-specified · ❌ missing.
>
> **Verdict: structure ~85% covered. ~15 additions needed — 4 genuinely missing
> (Star Coins, social login, support ticket, calendar export).**

## Coverage by section
| PDF section (screens) | Status | Note |
|---|---|---|
| Auth — splash/intro/signup/login/OTP/forgot/reset (1–7) | ⚠️ | core ✅ but **❌ social login (Google/Apple)**; login by email **or phone** |
| Onboarding 5 steps + guides (8–12) | ✅ | matches `/onboarding/*` + `/guides` |
| Subscription (13–15) | ⚠️ | **3 tiers** Free / Infinity Lite £9.99 / Infinity Core £33 + **7-day trial** + monthly/yearly toggle — my `/plans` is generic 2-tier |
| Home dashboard (16) | ✅ | badge / Magic Score / coins / AI banner / sections all in `/home/feed` |
| AI Guide — choose guide + chat (17–19) | ⚠️ | Seer ✅; **action cards** (recommend/create playlist/add reminder/start session) = phase 2 |
| Events — list/detail/cart/checkout/success (20–24) | ⚠️ | book/cart/checkout ✅; **❌ Add-to-Calendar (Google/Apple/Outlook), Share, Get-Location, available spaces**; checkout **VAT/tax + platform fee + Star-Coins redemption** missing |
| Meditations / Library / Audio (25–28) | ⚠️ | list/detail/player/completion ✅; **player progress persistence (continue-from-left-off) + download** under-specified |
| Playlist / Vault (29–31) | ⚠️ | **full CRUD**: create + **cover upload**, delete, **pin**, rename, download, track add/remove/reorder, Liked, Recently Played — only read modeled |
| Breath Pacer (32–39) | ⚠️ | presets + save-session ✅; **❌ save custom ROUTINES + rich settings (Jerry's voice, chimes, music select, holds) + breath music library + Jerry-voice audio** |
| Habit Tracker (40–43) | ⚠️ | list/detail/toggle/create ✅; **freeze-today, momentum, reminder time, history/calendar** missing |
| Challenges (44–47) | ⚠️ | only `/challenges/active` modeled — need **challenges LIST (All/Active/Completed) + multiple challenges + enroll/start** |
| Nutrition / Meal Tracker (48–51) | ⚠️ | meal-log ✅; **recipes-as-CONTENT (ingredients/method/categories/portions/prep/difficulty) is a separate library** I didn't split out |
| Exercise / Yoga (52–55) | ✅ | lists ✅; minor: levels + mark-complete (progress) |
| Community (56–60) | ✅ | feed/comments/create-thread/my-posts (edit/delete)/report + moderation all flagged |
| Blog (61–62) | ✅ | list/detail + share/save |
| Profile / Settings (63–70) | ⚠️ | basic ✅; **extended fields (bio/country/city/location/avatar) + push-notif prefs + change-guide + watch-intro + premium upsell**; **❌ Get Help / support ticket (department+message+device data)** |
| Coins / Leaderboard (71–73) | ⚠️ | Magic Coins ✅; **❌ Star Coins = a SECOND currency** ("make the difference very clear"); leaderboard **tabs Today/Week/All-Time** |
| Notifications (74) | ✅ | list / mark-all-read / types match |
| Live Calls / Workshops (75–76) | ⚠️ | **Live Membership Calls (Frequency Spa / Live Meditation / Fearless Focus) + join/replay** — only partial via events/workshops |
| Cross-cutting | ⚠️ | **search across Meditations/Events/Nutrition/Exercise/Yoga/Blog/Playlist** (only blog flagged); **currency variable + auto-localization**; "AI reminder if session missed" |

---

## Additions needed (the real gap list)

### ❌ Missing entirely
1. **Star Coins** — a 2nd currency separate from Magic Coins (earn history + how-to-earn + **redeemable at checkout**; profile shows both). Needs its own ledger + redemption flow. *(The mock `/coins/wallet` enum already hinted `'MGC'|'Stars'`.)*
2. **Social login** — Continue with **Google** + **Apple** on signup & login (old Flutter app had none → net-new OAuth).
3. **Get Help / support ticket** — Screen 70: department (Tech/Account/Billing/App/Event) + message + capture device data. (Old app used Gravity Forms.)
4. **Events → Add to Calendar** (Google / Apple-iCal / Outlook 365 / Outlook Live = ICS export) + **Share Event** + **Get Location** (physical) + **available spaces**.

### ⚠️ Under-specified (extend existing)
5. **Subscription: 3 tiers** (Free / Lite £9.99 / Core £33) + **7-day free trial** + monthly/yearly billing toggle (+ Apple Pay/Google Pay/Stripe; IAP vs Stripe note).
6. **Breath routines**: save/load custom routines + per-practice settings (Pyramid 4/2-step, Fire/DNA/Pineal/Custom) + **breath music library** + **Jerry's voice** audio + chimes. *(In the PDF's backend-sync list.)*
7. **Challenges**: list + multiple challenges + **enroll/start** + completed history (not just "active").
8. **Nutrition recipes** = content library (ingredients/method/nutritional profile/categories) **separate** from the meal-tracker (log intake + macros + set calories).
9. **Checkout**: VAT/tax + **platform fee** + **Star Coins redemption** + discount.
10. **Profile**: bio, country, city, location, **avatar upload**, **push-notification preferences**, **change guide**, premium upsell.
11. **Playlist CRUD**: create + cover upload, delete, pin, rename, download, track add/remove/reorder, Liked, Recently Played.
12. **Player**: progress persistence (continue-from-left-off across devices) + downloads.
13. **Cross-content search** (most list screens have a search bar).
14. **AI action cards** (recommend/create-playlist/add-reminder/start-session) — UI now, backend actioning phase 2.
15. **Live Membership Calls**: join (live) / replay (recorded) as a distinct surface.

---

## Spec facts to lock (from the PDF, not derivable elsewhere)
- **Two currencies**: Magic Coins (earned via rituals) + Star Coins (redeemable). Keep them clearly distinct.
- **Tiers/prices**: Free £0 · Infinity Lite £9.99/mo · Infinity Core/Infinity Membership £33/mo · 7-day free trial · yearly saves 40%.
- **5 AI guides**: Blaze (direct), Seraphina (gentle), Kira (expansive), Oryn (structured), Soleil (uplifting). *(Note: these guide names ≠ the in-app "The Seer" branding used in the new RN build — confirm which wins.)*
- **Currency must be a variable** (no mixing £/$) → ready for auto-localization by device/region.
- **Copy bans**: no lorem ipsum, no "Post Malone/Deloitte", no real-estate/property/investment text, no demo names.
- **Backend-sync explicitly required for**: Users, Subscriptions, Content, Playlists/Vault, Events, Purchases, Habit progress, Breathwork routines, Coins, Community posts.
