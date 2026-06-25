import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { getPayload } from 'payload'
import config from './payload.config'

const img = (seed: string, w = 800, h = 600) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`

// Real production data (reshaped from api.starmagichealing.org) lives in ./seed-data/*.json
const __seedDir = dirname(fileURLToPath(import.meta.url))
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const loadData = (f: string): any[] => JSON.parse(readFileSync(join(__seedDir, 'seed-data', f), 'utf8'))

async function run() {
  const payload = await getPayload({ config })

  // 1. First admin user (idempotent)
  const ADMIN = { email: 'admin@starmagic.dev', password: 'starmagic123' }
  const haveAdmin = await payload.find({ collection: 'users', where: { email: { equals: ADMIN.email } }, limit: 1 })
  if (haveAdmin.totalDocs === 0) {
    await payload.create({ collection: 'users', data: ADMIN })
    console.log(`✓ admin ${ADMIN.email} / ${ADMIN.password}`)
  }

  // 2. Categories
  const CATS = [
    { key: 'meditation', title: 'Meditation', icon: 'Sparkles', imageUrl: img('cat-med', 400, 400), order: 0 },
    { key: 'light-language', title: 'Light Language', icon: 'Languages', imageUrl: img('cat-ll', 400, 400), order: 1 },
    { key: 'teaching', title: 'Spiritual Teachings', icon: 'BookOpen', imageUrl: img('cat-teach', 400, 400), order: 2 },
    { key: 'healing', title: 'Remote Healing', icon: 'HandHeart', imageUrl: img('cat-healing', 400, 400), order: 3 },
    { key: 'high-vibration', title: 'High Vibration', icon: 'Zap', imageUrl: img('cat-highvib', 400, 400), order: 4 },
  ]
  const catId: Record<string, number | string> = {}
  for (const c of CATS) {
    const found = await payload.find({ collection: 'categories', where: { key: { equals: c.key } }, limit: 1 })
    const doc = found.totalDocs ? found.docs[0]! : await payload.create({ collection: 'categories', data: c })
    catId[c.key] = doc.id
  }

  // 3. Meditations / content
  const ITEMS = [
    // Meditations — REAL production data (pulled live from api.starmagichealing.org get-home + get-playlist-meditations)
    { title: 'The Diamond Spark', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 213737, likeCount: 377, duration: '26:26', tierRequired: 'infinity', featured: true, imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2023/10/diamond.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2023/10/diamond-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/the-diamond-spark-bounced_213737.mp3', description: 'Inside every human being is a divine spark that gives you access to a whole universe of raw potential. Connect and activate the spark and it will set' },
    { title: 'Recode and Upgrade Your Physical Hardware', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 223514, likeCount: 308, duration: '31:31', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2023/12/Meditation_15thDec_Recode-Upgrade-Your-Physical-Hardware.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2023/12/Meditation_15thDec_Recode-Upgrade-Your-Physical-Hardware-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/recode-and-upgrade-your-physical-hardware-1_223514.mp3', description: 'Our physical bodies are our Avatars. They are the home of our Soul in this reality field. Just like a high performance car is upgraded, so can your' },
    { title: 'Be Pure Love & Manifest', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 131421, likeCount: 213, duration: '32:33', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Be-Pure-Love-and-manifest.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Be-Pure-Love-and-manifest-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/be-pure-love---manifest-bounced_131421.mp3', description: 'This meditation is a daily tool that will guarantee you manifest fluidly and effectively. This will take you beyond your body and into a state of' },
    { title: 'Unity', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 3285109, likeCount: 11, duration: '28:28', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2026/06/PHOTO-2026-05-14-13-49-53.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2026/06/PHOTO-2026-05-14-13-49-53-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/unity_3285109.mp3', description: 'This meditation is a beautiful galactic journey into the frequency of unity, harmony, and connection. So much of the human experience has been shaped' },
    { title: 'Immortal', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 106979, likeCount: 66, duration: '18:18', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Immortal.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Immortal-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/immortal-bounced_106979.mp3', description: '' },
    { title: 'Just Be', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 100801, likeCount: 23, duration: '15:45', tierRequired: 'free', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Just-be.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Just-be-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/just-be-bounced_100801.mp3', description: '' },
    { title: 'Radically Unique', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 210706, likeCount: 15, duration: '30:30', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/radically-unique.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/radically-unique-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/radically-unique-bounced_210706.mp3', description: '' },
    { title: 'Radiating Love & Magic', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 95676, likeCount: 20, duration: '15:50', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Radiate-Love-Magic.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/Radiate-Love-Magic-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/radiate-love---magic-bounced_95676.mp3', description: '' },
    { title: 'Cosmic Infusion', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 182841, likeCount: 27, duration: '10:00', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/cosmic-infusion.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/cosmic-infusion-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/cosmic-infusion--bounced_182841.mp3', description: '' },
    { title: '5D Ascension', kicker: 'Meditation', type: 'meditation', cat: 'meditation', legacyId: 209843, likeCount: 21, duration: '33:33', tierRequired: 'infinity', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/5D-Ascension.jpg', posterImageMedium: 'https://www.starmagichealing.org/wp-content/uploads/2022/06/5D-Ascension-225x300.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/5d-ascension-bounced_209843.mp3', description: '' },
    { title: 'Lyran Courage Code', kicker: 'Light Language', type: 'light_language', cat: 'light-language', duration: '12:00', description: 'A transmission to activate courage and recalibrate the heart.' },
    { title: 'Oneness — Is It Real?', kicker: 'Teaching', type: 'teaching', cat: 'teaching', duration: '22:10', description: 'A mystery school teaching on the nature of oneness.' },
    // Remote Healing (real content from production)
    { title: 'Ancestral Line Healing', kicker: 'Healing', type: 'meditation', cat: 'healing', duration: '29:29', description: 'A deep healing journey to clear and harmonise your ancestral lines.', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2026/06/PHOTO-2026-04-30-13-39-23.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/ancestral-healing_3285092.mp3' },
    { title: 'Full Body Scan', kicker: 'Healing', type: 'meditation', cat: 'healing', duration: '18:18', description: 'Receive a full body scan, then experience plasma frequencies healing all it picks up.', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2025/01/Meditation_body-scan_3rd-Jan-2025.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/full-body-scan-bounced_286506.mp3' },
    { title: 'Heal the Mother Wound', kicker: 'Healing', type: 'meditation', cat: 'healing', duration: '49:00', description: 'A transformative journey into healing the mother wound with the Council of the Mothers.', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2026/05/Heal-the-Mother-Wound-Meditation.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/heal-the-fathermwound_3282983.mp3' },
    // High Vibration (real content from production)
    { title: 'Legendary', kicker: 'High Vibration', type: 'meditation', cat: 'high-vibration', duration: '57:57', description: 'A powerful activation to awaken the legendary frequency within you.', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2026/06/PHOTO-2026-04-30-13-39-23-1.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/legendary_3285102.mp3' },
    { title: 'Quantum Shift', kicker: 'High Vibration', type: 'meditation', cat: 'high-vibration', duration: '51:51', description: 'A longer galactic journey for deep expansion and energetic recalibration.', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2026/03/PHOTO-2026-02-26-15-03-37.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/quantum-shift_3268251.mp3' },
    { title: 'The Krystal Dragon', kicker: 'High Vibration', type: 'meditation', cat: 'high-vibration', duration: '38:34', description: 'Activate the Krystal Dragon codes — strength, wisdom, protection, higher consciousness.', imageUrl: 'https://www.starmagichealing.org/wp-content/uploads/2026/05/PHOTO-2026-04-23-17-08-40-2.jpg', audioUrl: 'https://www.starmagichealing.org/wp-content/uploads/smh_audio/krystal-dragon_3282986.mp3' },
  ]
  // Reseed meditations wholesale so real production fields (legacyId/likeCount/poster/audio/tier) get written
  // even where a meditation with the same title already exists from an earlier seed.
  const existingMeds = await payload.find({ collection: 'meditations', limit: 1000 })
  for (const doc of existingMeds.docs) await payload.delete({ collection: 'meditations', id: doc.id })
  for (const it of ITEMS) {
    const legacyId = (it as { legacyId?: number }).legacyId
    const slug = (it as { slug?: string }).slug ?? (legacyId != null ? String(legacyId) : undefined)
    await payload.create({
      collection: 'meditations',
      data: {
        title: it.title,
        kicker: it.kicker,
        type: it.type as 'meditation' | 'light_language' | 'teaching',
        category: catId[it.cat],
        duration: it.duration,
        imageUrl: (it as { imageUrl?: string }).imageUrl ?? img(it.title),
        posterImageMedium: (it as { posterImageMedium?: string }).posterImageMedium,
        audioUrl: (it as { audioUrl?: string }).audioUrl ?? 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        description: it.description,
        author: 'Jerry Sargeant',
        featured: Boolean((it as { featured?: boolean }).featured),
        likeCount: (it as { likeCount?: number }).likeCount ?? 0,
        tierRequired: ((it as { tierRequired?: string }).tierRequired ?? 'free') as 'free' | 'infinity',
        ...(legacyId != null ? { legacyId } : {}),
        ...(slug ? { slug } : {}),
      },
    })
  }

  // 3b. Light Language → meditations (real production data: get-home light_languages)
  for (const ll of loadData('light-language.json')) {
    await payload.create({
      collection: 'meditations',
      data: {
        title: ll.title,
        kicker: 'Light Language',
        type: 'light_language',
        category: catId[ll.cat],
        duration: ll.duration || '',
        imageUrl: ll.imageUrl || img(ll.title),
        posterImageMedium: ll.posterImageMedium,
        audioUrl: ll.audioUrl || '',
        description: ll.description,
        author: 'Jerry Sargeant',
        likeCount: 0,
        tierRequired: (ll.tierRequired ?? 'free') as 'free' | 'infinity',
        ...(ll.legacyId != null ? { legacyId: ll.legacyId, slug: String(ll.legacyId) } : {}),
      },
    })
  }

  // 3c. Mystery School → teaching meditations (VIDEO, real production: get-blogs blog_type=inspire → Vimeo)
  for (const ms of loadData('mystery-school.json')) {
    await payload.create({
      collection: 'meditations',
      data: {
        title: ms.title,
        kicker: ms.kicker || 'Mystery School',
        type: 'teaching',
        category: catId[ms.cat],
        duration: ms.duration || '',
        imageUrl: ms.imageUrl || img(ms.title),
        posterImageMedium: ms.posterImageMedium,
        videoUrl: ms.videoUrl || '',
        description: ms.description,
        author: 'Jerry Sargeant',
        likeCount: 0,
        tierRequired: (ms.tierRequired ?? 'free') as 'free' | 'infinity',
        ...(ms.legacyId != null ? { legacyId: ms.legacyId, slug: String(ms.legacyId) } : {}),
        ...(ms.legacyVimeoId ? { legacyVimeoId: String(ms.legacyVimeoId) } : {}),
      },
    })
  }

  // 4. Blog — real production articles (get-blogs)
  const existingBlog = await payload.find({ collection: 'blog', limit: 1000 })
  for (const doc of existingBlog.docs) await payload.delete({ collection: 'blog', id: doc.id })
  for (const b of loadData('blog.json')) {
    await payload.create({
      collection: 'blog',
      data: {
        title: b.title,
        slug: b.slug,
        category: b.category,
        imageUrl: b.imageUrl || img(b.title, 900, 600),
        readTime: b.readTime,
        excerpt: b.excerpt,
        authorName: 'Jerry Sargeant',
        authorRole: 'Founder',
        authorAvatar: 'https://i.pravatar.cc/120?img=12',
        body: (b.body ?? []).map((p: { paragraph: string }) => ({ paragraph: p.paragraph })),
        featured: Boolean(b.featured),
      },
    })
  }

  // 5. Wellness (exercise / yoga) — real production videos (get-yoga-videos + get-exercise-videos)
  const existingWell = await payload.find({ collection: 'wellness', limit: 1000 })
  for (const doc of existingWell.docs) await payload.delete({ collection: 'wellness', id: doc.id })
  for (const [i, w] of loadData('wellness.json').entries()) {
    await payload.create({
      collection: 'wellness',
      data: {
        slug: w.slug,
        title: w.title,
        kind: w.kind as 'exercise' | 'yoga',
        kicker: w.kicker,
        duration: w.duration || '',
        imageUrl: w.imageUrl || img(w.title),
        videoUrl: w.videoUrl || 'https://player.vimeo.com/video/805267991',
        order: w.order ?? i,
        ...(w.legacyVimeoId ? { legacyVimeoId: String(w.legacyVimeoId) } : {}),
      },
    })
  }

  // 6. Events — real production (get-home infinity_events) + Workshops (placeholder below)
  const existingEvents = await payload.find({ collection: 'events', limit: 1000 })
  for (const doc of existingEvents.docs) await payload.delete({ collection: 'events', id: doc.id })
  for (const [i, e] of loadData('events.json').entries()) {
    await payload.create({ collection: 'events', data: { ...e, imageUrl: e.imageUrl || img(e.title), order: e.order ?? i } })
  }
  const WORKSHOPS = [
    { slug: 'theta-descent', title: 'Frequency Spa', subtitle: '30 Min Live Meditation', date: 'Jul 24, 2025 · 4:30 PM', imageUrl: 'https://picsum.photos/seed/smh-workshop-frequency/800/1000', included: true, subscription: false, shareUrl: 'https://starmagic.app/live/theta-descent' },
    { slug: 'light-language', title: 'Light Language Activation', subtitle: '45 Min Live Transmission', date: 'Jul 31, 2025 · 6:00 PM', imageUrl: 'https://picsum.photos/seed/smh-workshop-light/800/1000', included: false, subscription: true, shareUrl: 'https://starmagic.app/live/light-language' },
    { slug: 'fearless-focus', title: 'Fearless Focus', subtitle: '20 Min Breath Intensive', date: 'Aug 7, 2025 · 7:00 AM', imageUrl: 'https://picsum.photos/seed/smh-workshop-focus/800/1000', included: true, subscription: false, shareUrl: 'https://starmagic.app/live/fearless-focus' },
  ]
  for (const [i, w] of WORKSHOPS.entries()) {
    const found = await payload.find({ collection: 'workshops', where: { slug: { equals: w.slug } }, limit: 1 })
    if (found.totalDocs) continue
    await payload.create({ collection: 'workshops', data: { ...w, order: i } })
  }

  // 7. Digital Courses — real "workshop_resource" catalog from starmagichealing.org.
  // Access-gated cards: membership = included for Infinity Members · purchase = one-off (Tutor LMS via Woo).
  // Inner module/lesson videos are migrated later from Tutor; the catalog + access shape is what matters here.
  const COURSES = loadData('courses.json')
  // Replace the catalog wholesale so it mirrors production (drop earlier placeholder courses).
  const existingCourses = await payload.find({ collection: 'courses', limit: 500 })
  for (const doc of existingCourses.docs) await payload.delete({ collection: 'courses', id: doc.id })
  for (const [i, c] of COURSES.entries()) {
    await payload.create({ collection: 'courses', data: { ...c, order: i } })
  }

  // 8. Playlists (Library) — real curated playlists with real tracks (get-playlist-meditations)
  const existingPl = await payload.find({ collection: 'playlists', limit: 1000 })
  for (const doc of existingPl.docs) await payload.delete({ collection: 'playlists', id: doc.id })
  for (const [i, p] of loadData('playlists.json').entries()) {
    await payload.create({
      collection: 'playlists',
      data: {
        slug: p.slug,
        title: p.title,
        coverImage: p.coverImage || null,
        icon: p.icon || (p.coverImage ? null : 'ListMusic'),
        trackCount: p.trackCount ?? (p.tracks?.length ?? 0),
        order: p.order ?? i,
        tracks: (p.tracks ?? []).map((t: { trackId: string; title: string; artist?: string; duration?: string; artwork?: string; downloaded?: boolean }) => ({
          trackId: t.trackId,
          title: t.title,
          artist: t.artist || 'Star Magic',
          duration: t.duration || '',
          artwork: t.artwork || '',
          downloaded: Boolean(t.downloaded),
        })),
      },
    })
  }

  // 9. Vault (downloadable catalogue)
  const VAULT = [
    { slug: 'garden', title: 'The Magical Garden', image: 'https://picsum.photos/seed/starmagic-garden2/800/1000', sizeLabel: '48 MB', downloaded: true },
    { slug: 'sleep-freq', title: 'Deep Sleep Frequency', image: 'https://picsum.photos/seed/starmagic-aura/800/1000', sizeLabel: '36 MB', downloaded: true },
    { slug: 'abundance', title: 'Abundance Activation', image: 'https://picsum.photos/seed/starmagic-yoga/800/1000', sizeLabel: '29 MB', downloaded: true },
    { slug: 'pineal', title: 'Pineal Awakening', image: 'https://picsum.photos/seed/starmagic-mandala/800/1000', sizeLabel: '0 MB', downloaded: false },
  ]
  for (const [i, v] of VAULT.entries()) {
    const found = await payload.find({ collection: 'vault', where: { slug: { equals: v.slug } }, limit: 1 })
    if (found.totalDocs) continue
    await payload.create({ collection: 'vault', data: { ...v, order: i } })
  }

  const counts = await Promise.all(
    ['categories', 'meditations', 'blog', 'wellness', 'events', 'workshops', 'courses', 'playlists', 'vault'].map((c) => payload.count({ collection: c as 'categories' })),
  )
  console.log(`✅ CMS seeded: ${counts[0]!.totalDocs} cats, ${counts[1]!.totalDocs} meditations, ${counts[2]!.totalDocs} blog, ${counts[3]!.totalDocs} wellness, ${counts[4]!.totalDocs} events, ${counts[5]!.totalDocs} workshops, ${counts[6]!.totalDocs} courses, ${counts[7]!.totalDocs} playlists, ${counts[8]!.totalDocs} vault`)
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
