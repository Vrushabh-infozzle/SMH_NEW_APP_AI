import type { BlogPostDto } from '@/features/blog/data/dto/blog.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/1200/800`;
const author = {
  name: 'Jerry Sargeant',
  role: 'Founder, Star Magic',
  avatar: 'https://i.pravatar.cc/120?img=12',
};

export const blogFixture: BlogPostDto[] = [
  {
    id: 'science-of-sound-healing',
    image: img('blog-sound'),
    title: 'The Science of Sound Healing',
    category: 'Healing',
    read_time: '5 min read',
    excerpt: 'How specific frequencies guide the nervous system into deep repair and release.',
    author,
    body: [
      'There is a reason cultures across every continent have turned to sound for healing. From Tibetan singing bowls to the human voice, vibration speaks a language the body understands before the mind does.',
      'When we listen to a tone tuned to a specific frequency, the nervous system begins to entrain — slowly matching its own rhythm to the sound. Heart rate softens. Breath deepens. The fight-or-flight response loosens its grip.',
      'This is not magic in the mystical sense alone — it is also physiology. And yet, sit with a sound bath long enough and the line between the two begins to blur.',
    ],
    featured: true,
  },
  {
    id: 'grounding-in-a-restless-world',
    image: img('blog-ground'),
    title: 'Grounding in a Restless World',
    category: 'Spirit',
    read_time: '4 min read',
    excerpt: 'Simple daily rituals to return to your body when life feels scattered.',
    author,
    body: [
      'Restlessness is rarely a sign that something is wrong with you. More often it is a signal that you have drifted up and out of your body, living in the noise of the day rather than the quiet of the ground beneath you.',
      'Grounding is the practice of coming home. A bare foot on cool earth, a slow exhale, a hand on the heart — each is a small act of return, a reminder that you are here, now, and held.',
      'Begin with a single minute. Stand still, soften your knees, and let your weight pour down through your feet. The world will still be there when you look up — only you will meet it more whole.',
    ],
  },
  {
    id: 'breath-as-a-doorway',
    image: img('blog-breath'),
    title: 'Breath as a Doorway',
    category: 'Breathwork',
    read_time: '6 min read',
    excerpt: 'Why the breath is the fastest path to a calm, clear and present mind.',
    author,
    body: [
      'Of all the doorways into a calmer state of being, the breath is the one you always carry with you. It needs no app, no cushion, no quiet room — only your attention.',
      'Lengthen the exhale and the body reads it as safety. The heart slows, the mind settles, and a spaciousness opens where moments ago there was only static.',
      'This is the quiet power of breathwork: it asks for almost nothing, and in return it hands you back the present moment, again and again, whenever you remember to begin.',
    ],
  },
];
