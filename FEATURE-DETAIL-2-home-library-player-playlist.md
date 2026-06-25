# Feature Detail — Batch 2: Home · Meditations/Library · Audio Player · Playlists/Vault

> Format: màn · field/control · action · API (req/resp) · gating · OLD↔NEW · edge case.

---

# A. HOME DASHBOARD — ⬆️

## A1. Home
- **Header:** "Welcome Back, [First Name]" · **membership badge** (Free/Lite/Core) · **Magic Score** · **Tokens/Coins** · **AI reminder banner** nếu lỡ session ("Bạn bỏ lỡ buổi tối qua…").
- **Sections (theo PDF):**
  1. **View our Infinity Library** — grid: Meditation · Light Language · Spiritual Teachings · Breathwork · Cosmic Yoga · Remote Healings · Exercise · Nutrition (mỗi ô icon+title→ feature).
  2. **Upcoming Live Sessions** — cards: event title · type (Live Meditation/Workshop/Healing) · date/time · CTA View/Book/Add to Calendar.
  3. **Recommended For You** — **AI-personalized** từ onboarding answers: Meditation/Light Language/Yoga/Breathwork/Teaching.
  4. **Continue Listening** — audio/video đang nghe dở (resume).
  5. **Active Challenge** — vd "Healing Challenge — Day 3 of 14", CTA Continue.
  6. **Breath Pacer** — CTA Start Breathing.
  7. **Habit Tracker** — CTA Start Tracking.
- **API:** `GET /home/feed` → `{ greeting_name, stats:{member, magic_score, magic_coins}, featured{...}, continue{...}|null, upcoming_live:[...], recommended:[...], active_challenge{...}|null }`.
- **Gating:** guest/free thấy grid + preview; section locked (vd Habit/Community) ẩn hoặc hiện upsell theo tier.
- **OLD↔NEW:** OLD có grid categories + curated/recommended + recipes/blogs/shorts/events + "Book Free Call" + dialog mood + resume-download dialog. NEW bỏ mood/free-call, **thêm Magic Score/Coins + AI banner + Active Challenge + Breath/Habit CTA**. Recommended của NEW do AI (onboarding), OLD theo backend.
- **Edge:** guest → ẩn coins/score, banner "Đăng nhập để cá nhân hóa".

---

# B. MEDITATIONS / LIBRARY — ≈ ⚠️

## B1. Meditations Home
- **UI:** title "Meditations" · **Search** · sections: **Most Liked · Browse All · 5 Minute Meditations · Abundance · Recorded Live Meditations · Healing**.
- **Card:** Title · Category · Duration · Image/thumbnail · **Like icon** · **Download status** · **Completed/listened indicator**.
- **API:** `GET /categories` → `{categories:[{id,title,icon,image,count}]}` · `GET /content?category=` → `{content:[{id,title,kicker,duration,image,category}]}` · `GET /meditations`.
- **OLD↔NEW:** OLD search **local sau khi fetch** → NEW nên **server-side + paginated** (data thật 113 blogs/6 trang). OLD sections = playlists; NEW sections rõ ràng.

## B2. Content Detail (meditation / light language / teaching)
- **UI:** Title · Category · **Video/audio indicator** · Description (HTML render) · Duration · **Teacher/creator** (Star Magic / Jerry Sargeant) · "movements"/timestamps (nếu có).
- **Actions:** **Start Listening / Start Meditation** · **Add to Playlist** · **Like/Favourite** · **Download**.
- **API:** `GET /content/:id` → `{id,title,kicker,duration,image,category,description,movements:[{index,title,timestamp}],author,audio_url}`.
- **Gating:** nếu `tier_required` > tier user → `locked:true`, không kèm `audio_url`, hiện paywall "Unlock Premium".
- **OLD↔NEW:** OLD detail: HTML desc + like + add-playlist + save-vault. NEW thêm teacher + movements + completed indicator.

## B3. Audio Player — ≈ (OLD đã đầy đủ)
- **Hiển thị:** Title · Artist/Teacher (Star Magic / Jerry Sargeant) · cover (zoom) · progress bar · current/total time.
- **Controls:** Play/Pause · Back/Forward (seek ±15s) · **Playback speed** (0.5/1/1.25/1.5/2/3x) · **Shuffle** · **Repeat** (off/one/all) · **Sleep timer** · **Queue / Next tracks** · **Continue from where left off**.
- **Actions:** Add to Playlist/Vault · Like/Favourite · **Download**.
- **Sau khi xong → B4 Completion.**
- **API:** `GET /tracks/:id` → `{id,kicker,title,subtitle,artwork,audio_url,duration_sec}`. Premium → **signed URL ngắn hạn (Bunny token)**. Tiến độ lưu: `playback_progress` (gap). Listen log: `listening_history`.
- **OLD↔NEW:** ⚠️ OLD player **rất đầy đủ** (speed/shuffle/repeat/queue/auto-advance/sleep/download/background). NEW giữ y vậy + **continue cross-device** (lưu server) + completion-reward. Media: Bunny/Vimeo HLS.

## B4. Completion / Reward 🆕(màn mới)
- **UI:** "Well done — You completed your session." · **Meditation time** · **Magic Coins earned** · Total score (nếu có).
- **Actions:** View Progress · Start Another Session · Go Home.
- **API:** khi hoàn thành → server ghi `listening_history` + **credit coins** (`coin_ledger`, reason=session_complete) → trả `{coins_earned, new_balance}`.
- **OLD↔NEW:** 🆕 OLD không có màn reward coins (chỉ tăng streak).

---

# C. PLAYLISTS / VAULT — ≈ ⚠️

## C1. My Playlist / Vault (home)
- **UI:** title "My Playlist / Vault" · Search · sections: **Liked Playlist · My Playlists · Downloaded · Recently Played**.
- **Card:** Playlist name · số bài/sessions · Downloaded/pinned status.
- **API:** `GET /playlists` → `{playlists:[{id,title,cover_image,track_count,icon?}]}` · `GET /vault` → `{items:[{id,title,image,size_label,downloaded}]}`.

## C2. Create Playlist
- **UI:** **Upload Cover** · Playlist Name · CTA Create Playlist.
- **API (gap):** `POST /playlists` req `{name, cover_image?}` → playlist · upload cover qua Bunny.

## C3. Playlist Detail
- **UI:** Playlist title · Search-within · actions: **Delete · Pin · Rename · Download Playlist**.
- **Track list:** Title · Duration · per-track: **Remove · Add to queue · Add to another playlist · Download**.
- **API (gap):** `GET /playlists/:id` → `{playlist{...}, tracks:[{id,title,artist,duration,artwork,downloaded}]}` · `POST/DELETE /playlists/:id/tracks` · `PATCH /playlists/:id` (rename/pin) · `DELETE /playlists/:id`.
- **OLD↔NEW:** ⚠️ OLD có **trash 30-ngày + restore**, **offline sync** (background_downloader), **vault tổ chức theo NGÔN NGỮ**. NEW có pin + cover + recently-played + liked. **Đừng làm rớt trash/restore + offline** của OLD. *(Quyết định: giữ vault-by-language + trash/restore?)*
- **Storage:** Firestore (cũ) → **Postgres** (`playlists`, `playlist_tracks`, `vault_items`, `downloads`). Migrate Firestore `vaults`/`playlists_trash` → Postgres.

---

## Quyết định batch này
1. **Search**: chuyển local→server-side + pagination (nên).
2. **Vault theo ngôn ngữ + trash/restore** (OLD có): giữ hay đơn giản hóa?
3. **Continue/playback progress**: lưu server để cross-device (nên).
4. **Completion reward coins**: rule cộng coins mỗi session (bao nhiêu? chỉ premium content?).
