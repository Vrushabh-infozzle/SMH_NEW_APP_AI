import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Categories / meditations / blog are authored in Payload CMS (F3.1) — not seeded here.

  // Wellness / events / workshops / courses / playlists / vault are authored in Payload CMS (F3.1) — not seeded here.

  // Coin ledger (F6.1) — only for the demo user if they exist (created via Better Auth signup,
  // not here). Append-only in prod; for the seed we reset + re-insert so it's idempotent.
  const demo = await prisma.user.findUnique({ where: { email: 'jerry@cosmos.com' } });
  let ledgerCount = 0;
  if (demo) {
    const now = Date.now();
    const ago = (h: number) => new Date(now - h * 3_600_000);
    const LEDGER = [
      { amount: 1335, kind: 'earn', title: 'Welcome bonus', detail: 'Thanks for joining', icon: 'Gift', source: 'welcome', sourceId: 'signup', at: ago(240) },
      { amount: -200, kind: 'spend', title: 'Redeemed reward', detail: 'Sound bath unlock', icon: 'Gift', source: 'redeem', sourceId: 'soundbath', at: ago(72) },
      { amount: 50, kind: 'earn', title: '7-day streak bonus', detail: 'Keep showing up', icon: 'Flame', source: 'streak', sourceId: 'week-1', at: ago(48) },
      { amount: 10, kind: 'earn', title: 'Gratitude practice', detail: 'Daily reflection', icon: 'HeartHandshake', source: 'habit', sourceId: 'gratitude-1', at: ago(28) },
      { amount: 10, kind: 'earn', title: 'Reading streak', detail: '10 minutes reading', icon: 'BookOpen', source: 'habit', sourceId: 'reading-1', at: ago(26) },
      { amount: 20, kind: 'earn', title: 'Meditation finished', detail: '20 minutes clarity', icon: 'Sparkles', source: 'meditation', sourceId: 'med-1', at: ago(3) },
      { amount: 15, kind: 'earn', title: 'Morning ritual complete', detail: 'Cold Shower', icon: 'Sunrise', source: 'habit', sourceId: 'ritual-1', at: ago(1) },
    ];
    await prisma.coinLedger.deleteMany({ where: { userId: demo.id } });
    await prisma.coinLedger.createMany({
      data: LEDGER.map((l) => ({
        userId: demo.id,
        amount: l.amount,
        kind: l.kind,
        title: l.title,
        detail: l.detail,
        icon: l.icon,
        source: l.source,
        sourceId: l.sourceId,
        createdAt: l.at,
      })),
    });
    ledgerCount = LEDGER.length;
  }

  // ───────── Practice (Phase 5): habits, challenge, nutrition (demo user) ─────────
  let p5 = { habits: 0, challengeDays: 0, meals: 0 };
  if (demo) {
    const dk = (offset: number) => {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    // Habits + logs (streaks: meditation 12 done-today, breathwork 8 done-today, journaling 21, hydration 5)
    const HABITS = [
      { id: 'meditation', title: 'Morning meditation', icon: 'Moon', notes: 'Morning sit before checking my phone.', streak: 12, doneToday: true, sort: 0 },
      { id: 'breathwork', title: 'Breathwork', icon: 'Wind', notes: 'Pyramid breathing to start the day.', streak: 8, doneToday: true, sort: 1 },
      { id: 'journaling', title: 'Evening journaling', icon: 'BookOpen', notes: 'Three lines before bed.', streak: 21, doneToday: false, sort: 2 },
      { id: 'hydration', title: 'Hydration ritual', icon: 'Droplet', notes: 'Two litres, tracked.', streak: 5, doneToday: false, sort: 3 },
    ];
    await prisma.habitLog.deleteMany({ where: { userId: demo.id } });
    await prisma.habit.deleteMany({ where: { userId: demo.id } });
    for (const h of HABITS) {
      await prisma.habit.create({
        data: { id: h.id, userId: demo.id, title: h.title, icon: h.icon, notes: h.notes, coinsReward: 5, sortOrder: h.sort },
      });
      const startOffset = h.doneToday ? 0 : 1;
      const logs = Array.from({ length: h.streak }, (_, i) => ({
        habitId: h.id, userId: demo.id, logDate: dk(startOffset + i), done: true,
      }));
      await prisma.habitLog.createMany({ data: logs });
    }
    p5.habits = HABITS.length;

    // Challenge "Healing 14 Days" + 14 days + jerry progress (days 1-3 done)
    await prisma.userChallengeProgress.deleteMany({ where: { userId: demo.id } });
    await prisma.challengeDay.deleteMany({ where: { challenge: { id: 'healing-14' } } });
    await prisma.challenge.deleteMany({ where: { id: 'healing-14' } });
    await prisma.challenge.create({
      data: {
        id: 'healing-14',
        title: 'Healing 14 Days',
        description: 'Embark on a 14-day journey to heal your mind, body, and soul through guided practice.',
        totalDays: 14,
        rewards: [
          { id: 'r1', title: 'Cold Shower', detail: 'Deep focus tasks for 2+ hours', when: 'Today · 1:24 AM', amount: 150, currency: 'MGC' },
          { id: 'r2', title: 'Stretch', detail: '15-minute full-body stretch', when: 'Today · 3:45 AM', amount: 150, currency: 'MGC' },
          { id: 'r3', title: 'Nourish', detail: 'Nutritious meal, protein & fiber', when: 'Today · 7:12 AM', amount: 150, currency: 'MGC' },
        ],
      },
    });
    const dayTitles = ['Arrive & ground', 'Open the heart', 'Release & restore', 'Steady the mind', 'Cellular renewal', 'Inner sight', 'Integration'];
    for (let day = 1; day <= 14; day++) {
      await prisma.challengeDay.create({
        data: {
          challengeId: 'healing-14',
          day,
          challengeTitle: 'HEALING 14 DAYS',
          title: dayTitles[(day - 1) % dayTitles.length] ?? 'Practice',
          subtitle: "Complete today's practices to continue your streak.",
          coinsReward: 25,
          items: [
            { id: `d${day}-1`, title: 'Morning Intention Setting', meta: 'Meditation · 8 min', image: 'https://picsum.photos/seed/challenge-mandala/400/400' },
            { id: `d${day}-2`, title: 'Ancestral Release', meta: 'Healing · 18 min', image: 'https://picsum.photos/seed/challenge-forest/400/400' },
            { id: `d${day}-3`, title: 'Gratitude Reflection', meta: 'Journaling · 5 min', image: 'https://picsum.photos/seed/challenge-garden/400/400' },
          ],
        },
      });
    }
    for (const day of [1, 2, 3]) {
      await prisma.userChallengeProgress.create({ data: { userId: demo.id, challengeId: 'healing-14', day, done: true } });
    }
    p5.challengeDays = 14;

    // Nutrition goal + today's meals
    await prisma.meal.deleteMany({ where: { userId: demo.id } });
    await prisma.nutritionGoal.upsert({
      where: { userId: demo.id },
      create: { userId: demo.id, calorieGoal: 2000, proteinGoal: 140, carbsGoal: 250, fatGoal: 70 },
      update: { calorieGoal: 2000, proteinGoal: 140, carbsGoal: 250, fatGoal: 70 },
    });
    const today = dk(0);
    const MEALS = [
      { name: 'Oatmeal with Blueberries', kcal: 320, mealType: 'breakfast', protein: 12, carbs: 54, fat: 6, image: 'https://picsum.photos/seed/smh-oatmeal/800/800', h: 13 },
      { name: 'Grilled Chicken Salad with Avocado', kcal: 480, mealType: 'lunch', protein: 42, carbs: 24, fat: 22, image: 'https://picsum.photos/seed/smh-salad/800/800', h: 8 },
      { name: 'Salmon, Quinoa & Steamed Broccoli', kcal: 600, mealType: 'dinner', protein: 58, carbs: 34, fat: 30, image: 'https://picsum.photos/seed/smh-salmon/800/800', h: 2 },
    ];
    for (const m of MEALS) {
      await prisma.meal.create({
        data: {
          userId: demo.id, logDate: today, name: m.name, kcal: m.kcal, mealType: m.mealType,
          protein: m.protein, carbs: m.carbs, fat: m.fat, image: m.image,
          loggedAt: new Date(Date.now() - m.h * 3_600_000),
        },
      });
    }
    p5.meals = MEALS.length;

    // Notifications (Phase 10, per-user)
    await prisma.notification.deleteMany({ where: { userId: demo.id } });
    const mins = (m: number) => new Date(Date.now() - m * 60_000);
    const NOTIFS = [
      { icon: 'Sparkles', title: 'Your daily frequency is ready', body: '"Frequency of Stillness" — a 15-min sound bath awaits.', read: false, at: mins(2) },
      { icon: 'Flame', title: 'Streak protected', body: 'You kept your 12-day streak alive. Keep glowing.', read: false, at: mins(60) },
      { icon: 'Users', title: 'Maya replied to you', body: '"This session changed my evenings too 🌙"', read: true, at: mins(180) },
      { icon: 'Trophy', title: 'Challenge milestone', body: 'Halfway through the Healing 14 Days journey.', read: true, at: mins(60 * 24) },
      { icon: 'Calendar', title: 'Live workshop tomorrow', body: 'Sound Healing with Amara · 7:00 PM.', read: true, at: mins(60 * 26) },
      { icon: 'Gift', title: '150 Magic Coins earned', body: 'Day 3 complete — rewards added to your wallet.', read: true, at: mins(60 * 72) },
      { icon: 'Moon', title: 'A gentle reminder', body: "It's been a few days. Your stillness is waiting.", read: true, at: mins(60 * 120) },
    ];
    await prisma.notification.createMany({
      data: NOTIFS.map((n) => ({ userId: demo.id, icon: n.icon, title: n.title, body: n.body, read: n.read, createdAt: n.at })),
    });
  }

  // events / workshops / courses are authored in Payload CMS (F3.1) — only per-user commerce data seeded.
  const commerce = { cart: 0, orders: 0, cards: 0 };
  if (demo) {
    // Lesson progress (awakening-light: 2 done → progress 0.25)
    await prisma.lessonProgress.deleteMany({ where: { userId: demo.id } });
    for (const lid of ['al-l1', 'al-l2']) await prisma.lessonProgress.create({ data: { userId: demo.id, lessonId: lid, completed: true } });

    // Cart (per-user)
    await prisma.cartItem.deleteMany({ where: { userId: demo.id } });
    const CART = [
      { id: 'evt_frequency_spa', title: 'Frequency Spa', subtitle: 'Live Meditation · Miami, FL', price: 150, qty: 1, image: 'https://picsum.photos/seed/frequency-spa/240/240', sortOrder: 0 },
      { id: 'evt_sound_bath', title: 'Cosmic Sound Bath', subtitle: 'Live Workshop · Los Angeles, CA', price: 95, qty: 2, image: 'https://picsum.photos/seed/sound-bath/240/240', sortOrder: 1 },
    ];
    await prisma.cartItem.createMany({ data: CART.map((c) => ({ ...c, userId: demo.id })) });
    commerce.cart = CART.length;

    // Orders (per-user)
    await prisma.order.deleteMany({ where: { userId: demo.id } });
    const ORDERS = [
      { id: 'ord_10428', total: 154.5, status: 'confirmed', date: new Date('2026-05-24T18:30:00.000Z'), items: [{ id: 'evt_frequency_spa', title: 'Frequency Spa', subtitle: 'Live Meditation · Miami, FL', price: 150, qty: 1, image: 'https://picsum.photos/seed/frequency-spa/240/240' }] },
      { id: 'ord_10391', total: 99.5, status: 'confirmed', date: new Date('2026-05-11T19:00:00.000Z'), items: [{ id: 'evt_sound_bath', title: 'Cosmic Sound Bath', subtitle: 'Live Workshop · LA', price: 95, qty: 1, image: 'https://picsum.photos/seed/sound-bath/240/240' }] },
      { id: 'ord_10355', total: 49.5, status: 'pending', date: new Date('2026-05-02T17:00:00.000Z'), items: [{ id: 'evt_breath', title: 'Breath Intensive', subtitle: 'Online', price: 45, qty: 1, image: 'https://picsum.photos/seed/breath-int/240/240' }] },
    ];
    for (const o of ORDERS) await prisma.order.create({ data: { id: o.id, userId: demo.id, total: o.total, status: o.status, date: o.date, items: o.items } });
    commerce.orders = ORDERS.length;

    // Payment methods (per-user)
    await prisma.paymentMethod.deleteMany({ where: { userId: demo.id } });
    await prisma.paymentMethod.create({ data: { userId: demo.id, brand: 'visa', last4: '4242', expiry: '09/28', isDefault: true } });
    await prisma.paymentMethod.create({ data: { userId: demo.id, brand: 'mastercard', last4: '8210', expiry: '03/27', isDefault: false } });
    commerce.cards = 2;
  }

  // ───────── Community (Phase 8, global) ─────────
  await prisma.comment.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.story.deleteMany({});
  const STORIES = [
    { id: 'amara', name: 'Amara', avatar: 'https://i.pravatar.cc/150?img=32', sortOrder: 0 },
    { id: 'leo', name: 'Leo', avatar: 'https://i.pravatar.cc/150?img=12', sortOrder: 1 },
    { id: 'sky', name: 'Sky', avatar: 'https://i.pravatar.cc/150?img=15', sortOrder: 2 },
    { id: 'mira', name: 'Mira', avatar: 'https://i.pravatar.cc/150?img=47', sortOrder: 3 },
    { id: 'nova', name: 'Nova', avatar: 'https://i.pravatar.cc/150?img=20', sortOrder: 4 },
  ];
  for (const s of STORIES) await prisma.story.create({ data: s });
  const hrs = (h: number) => new Date(Date.now() - h * 3_600_000);
  await prisma.post.create({ data: { id: 'p1', authorName: 'Amara R.', authorAvatar: 'https://i.pravatar.cc/150?img=32', tag: 'Gratitude', text: 'Three months of daily practice and the shift is undeniable. Grateful for this community holding space. 🙏', image: 'https://picsum.photos/seed/starmagic-mandala/800/600', likesCount: 128, commentsCount: 24, createdAt: hrs(2) } });
  await prisma.post.create({ data: { id: 'p2', authorName: 'Leo M.', authorAvatar: 'https://i.pravatar.cc/150?img=12', tag: 'Breathwork', text: 'The pyramid breath before bed has completely changed my sleep. Anyone else?', image: null, likesCount: 86, commentsCount: 12, createdAt: hrs(5) } });
  const COMMENTS = [
    { author: 'Maya', avatar: 'https://i.pravatar.cc/150?img=45', text: 'This session changed my evenings too 🌙', likes: 4, h: 1 },
    { author: 'Leo M.', avatar: 'https://i.pravatar.cc/150?img=12', text: 'Beautifully said.', likes: 2, h: 1.5 },
    { author: 'Sky T.', avatar: 'https://i.pravatar.cc/150?img=15', text: 'Needed this today.', likes: 1, h: 1.8 },
    { author: 'Nova B.', avatar: 'https://i.pravatar.cc/150?img=20', text: 'Keep glowing ✨', likes: 0, h: 1.9 },
  ];
  for (const c of COMMENTS) await prisma.comment.create({ data: { postId: 'p1', authorName: c.author, authorAvatar: c.avatar, text: c.text, likes: c.likes, createdAt: hrs(c.h) } });

  console.log(
    `✅ seeded ${ledgerCount} coin-ledger + ${p5.habits} habits + ${p5.challengeDays} challenge-days + ${p5.meals} meals + ${commerce.cart} cart + ${commerce.orders} orders + ${commerce.cards} cards + ${STORIES.length} stories + 2 posts (content/wellness/blog/events/courses → CMS)`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
