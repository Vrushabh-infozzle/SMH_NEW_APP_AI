# Feature Detail — Batch 3: Breath Pacer · Habit Tracker · Challenges · Nutrition/Meal · Exercise/Yoga

> Format: màn · field/control · action · API · gating · OLD↔NEW · edge.

---

# A. BREATH PACER — ≈ (OLD đã HOÀN CHỈNH — gốc app "breathpacer"; chủ yếu GIỮ + chuyển lưu local→server) ⚠️

## A0. List
- **UI:** title + copy "Choose a guided breathing practice…" · **5 practice cards**: Pyramid · Fire · DNA · Pineal Gland Activation · **Custom Timer**. Mỗi card: Title · Description · Start Breathing.
- **API:** `GET /breath/presets` → `[{id,name,title,description,icon,default_pattern{inhale_sec,hold_sec,exhale_sec,hold_after_sec,cycles},accent,image}]`.

## A1. Pyramid — detail + settings
- **Detail:** chọn **4-Step (12-9-6-3)** hoặc **2-Step (12-6)** → Start.
- **Settings:** Speed (**Slow/Standard/Fast**) · **Jerry's Voice On/Off** · **Chimes at Start/Stop On/Off** · **Select Music** (None/Music 1/Music 2) · **Breath hold duration** (10–90s) · **Breath hold type** (Breathe In/Out/Both) · Skip Intro · **Save Routine** · Start.

## A2. Fire — settings
- Duration of Set · Number of Sets · **Recovery Breath after each set** (on→duration) · **Holding Period after each set** (on→duration + hold type) · Jerry's Voice · **Pineal Gland Activation toggle** · Music · Chimes · Skip Intro · Save Routine · Start.

## A3. DNA — settings
- Speed (Slow/Standard/Fast) · Number of Sets · Breathing Approach · Time per Set · Number of Breaths per Set · Hold (duration+type) · Recovery Breath · Jerry's Voice · Music · Chimes · Skip Intro · Save · Start.

## A4. Pineal Gland Activation — settings
- Number of Sets · Hold Time · Recovery Breath Duration · Jerry's Voice · Music · Chimes · Skip Intro · Save · Start.

## A5. Custom Timer 🆕
- Tự cấu hình pattern (inhale/hold/exhale/hold-after/cycles) + các toggle như trên.

## A6. Breath Session Active
- **States:** Get Ready to Breathe · Inhale · Hold · Exhale · Recovery Breath · Set count · Timer countdown. Vòng tròn animation theo nhịp + giọng Jerry + chimes.
- **Controls:** Play · Pause · Stop.

## A7. Breathwork Complete
- **Hiển thị:** Total duration · Number of sets · Hold time per set · Recovery breath per set · Jerry's Voice used · Music used · Chimes used.
- **Actions:** **Start Again** · **Save Routine** · Go Home.

## API + Storage
- `POST /breath/sessions` req `{preset_id,cycles_completed,total_cycles,duration_sec,completed_at}` → `{id,...}` → **credit coins** + tăng streak.
- **Routines (gap):** `breath_routines` (settings{} per-practice) + `breath_music` library. **OLD lưu Hive LOCAL → NEW lưu Postgres** (sync theo user, đa thiết bị).
- **Assets cần migrate:** audio **giọng Jerry** (theo phase inhale/hold/exhale) + **nhạc nền breath** → Bunny.
- **OLD↔NEW:** ⚠️ Gần y hệt. Khác biệt chính = **chỗ lưu routine** + thêm Custom Timer + (tùy) thưởng coins.

---

# B. HABIT TRACKER — 🆕 100%

## B1. Summary
- **UI:** checklist mặc định: Meditation · Cold Shower · Journaling · Yoga · Reading · Gratitude Practice. · **Today's Progress + Completion % + Streaks**.
- **Actions:** Save Today · **Create Habit** · **Ask Guide** (→ Seer) · **Remind Me**.
- **API:** `GET /habits` → `{habits:[{id,title,icon,streak,done_today,week_dots[]}]}` · `POST /habits/:id/toggle`.

## B2. Habit Overview
- Total Completed · Total Missed · Current Streak · Completion Rate · tabs **History · Calendar** (calendar có dấu completed/missed).

## B3. Create Habit
- Habit Name · Frequency · **Reminder Time** (optional) · Create.
- **API (gap):** `POST /habits`.

## B4. Habit Detail
- Habit name · Streak · Frequency · **Momentum** · **Freeze Today** · Internal notes · **Complete Today** · **Magic coins earned on completion**.
- **API:** `GET /habits/:id` → `{...,frequency,grid_days[],stats:[{label,value}],notes,coins_reward}`.
- **Gating:** Core tier (PDF: Habit Tracker ở Infinity Core).
- **Logic:** streak/momentum derive từ `habit_logs(date,status done|frozen)`. Hoàn thành → credit Magic Coins (ledger, idempotent theo habit+date).

---

# C. CHALLENGES — ⬆️ (OLD chỉ "nghe audio theo ngày", NEW thêm tracking)

## C1. Challenge Suggestions
- tabs **All · Active · Completed** · cards: Healing 14 Days · 24-Day Rapid Emotional Detox · CTA Continue/Start Challenge.
- **API (gap):** `GET /challenges` (list nhiều) + `POST /challenges/:id/enroll`.

## C2. Challenge Detail
- Progress **3/14 Completed** · Percentage · **Day grid** · About this challenge · Daily content · **Rewards history** · CTA Start/Continue.
- **API:** `GET /challenges/active` → `{id,title,description,total_days,current_day,days:[{day,done}],rewards:[{id,title,detail,when,amount,currency}]}`.

## C3. Challenge Day
- Day number · Search · **Assigned meditation/content list** · CTA Mark as Complete.
- **API:** `GET /challenges/active/days/:day` → `{day,challenge_title,title,subtitle,coins_reward,items:[{id,title,meta,image,done}]}`.

## C4. Challenge Complete Day
- "Day 3 Completed!" · "Awesome! You are healing…" · **Magic Coins earned** · View Progress.
- **API:** `POST /challenges/active/days/:day/complete` → cập nhật progress + **credit coins**.
- **OLD↔NEW:** OLD = 3 tier (7/13/27) audio-only, **không track**. NEW = enroll + track từng ngày + rewards + grid + tabs.

---

# D. NUTRITION / MEAL TRACKER — ⬆️ (recipes giữ = content, meal-tracker = mới)

## D1. Nutrition Home (recipes)
- Search · categories: **All · Detoxifying · Immune-Boosting · Anti-Inflammatory · High Protein · Breakfast · Lunch · Dinner** · sections Liked/Recommended/Other · card: Recipe title · Category · Description · View Details.
- **API (gap):** `GET /recipes?category=` (recipes = content trong CMS).

## D2. Nutrition Detail
- Recipe title · Portions · Prep time · Calories · Difficulty · **Ingredients** · **Method** · **Nutritional profile** · CTA **Add to Meal Log**.
- **API (gap):** `GET /recipes/:id`.

## D3. Meal Tracker
- Calories goal · Target reached · Kcal left · Today's meals · **Protein/Carbs/Fat** · CTA Add Meal · Log Daily Intake · **Set Calories**.
- **API:** `GET /nutrition/today` → `{calorie_goal,calories_consumed,macros:{protein:{current,goal},carbs:{...},fat:{...}},meals:[{id,name,kcal,time,image}]}`.

## D4. Log Intake
- Food Title · Food Identity/Meal type · Calories · Protein · Carbs · Fats · CTA Confirm Entry.
- **Future AI (coming-soon UI):** Speak what you ate · Upload food photo · AI estimates calories/macros.
- **API:** `POST /nutrition/meals` req `{name,kcal,meal_type,protein,carbs,fat,image}` → 201 meal.
- **OLD↔NEW:** OLD chỉ recipes (text). NEW thêm **meal log + macro + goal** (net-new) + giữ recipes.

---

# E. EXERCISE / YOGA — ⬆️

## E1. Exercise List
- title "Exercise" · Search · tabs **Beginner/Intermediate/Advanced** · cards: Cardio · Cardio Core Workout · Strength Training · HIIT Blast · Marathon Prep · CTA Start Workout.
- **API:** `GET /wellness/exercises` → `{items:[{id,title,kicker,duration,image,kind:'exercise',level?}]}`.

## E2. Exercise Detail
- Video/audio preview · Level · Title · Description · Duration · **Benefits** · CTA Start Workout / **Mark Complete**.

## E3. Cosmic Yoga List
- title "Cosmic Yoga" · Search · cards: Deep Sleep · Yoga for Arthritis · The Cosmic Mother · Mindful Breathing · Chakra Balancing · CTA Start Yoga.
- **API:** `GET /wellness/yoga` → `{items:[{id,title,kicker,duration,image,kind:'yoga'}]}`.

## E4. Yoga Detail
- Video/audio preview · Title · Description · Duration · Benefits · CTA Start Yoga / **Mark Complete**.
- **API (gap):** `POST /wellness/:id/complete` (progress).
- **Gating:** Lite=selected, Core=full (Cosmic Yoga + Exercise).
- **Media:** Vimeo/Bunny HLS (data thật: 104 yoga, 46 exercise có `level`).
- **OLD↔NEW:** OLD list-only (Yoga không level, Exercise có level). NEW thêm **detail + Mark Complete (progress)** + benefits.

---

## Quyết định batch này
1. **Breath routines** local→Postgres (sync) — xác nhận + migrate asset giọng Jerry/nhạc.
2. **Coins rules**: bao nhiêu coin cho breath/habit/challenge/session? (cấu hình `coin_earn_rules`).
3. **Challenge content**: gán meditation có sẵn vào từng ngày — nguồn nội dung (CMS).
4. Exercise/Yoga **Mark Complete** có cộng coins/streak không?
