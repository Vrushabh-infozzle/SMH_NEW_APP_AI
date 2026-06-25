import type {
  StoryDto,
  PostDto,
  CommentDto,
  ThreadDto,
} from '@/features/community/data/dto/community.dto';

const avatar = (id: number) => `https://i.pravatar.cc/150?img=${id}`;
const photo = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

/** In-memory stories — mutable so "viewed" could persist across the session. */
export const communityStories: StoryDto[] = [
  { id: 'amara', name: 'Amara', avatar: avatar(47), viewed: false },
  { id: 'leo', name: 'Leo', avatar: avatar(12), viewed: false },
  { id: 'sky', name: 'Sky', avatar: avatar(32), viewed: true },
  { id: 'mira', name: 'Mira', avatar: avatar(5), viewed: false },
  { id: 'nova', name: 'Nova', avatar: avatar(20), viewed: true },
];

/** In-memory feed — handlers mutate likes/liked/comments in place so they persist. */
export const communityPosts: PostDto[] = [
  {
    id: 'p1',
    author: { name: 'Amara R.', avatar: avatar(47) },
    tag: 'Gratitude',
    time_ago: '2h',
    text: 'Day 30 of the Healing Challenge complete. The somatic release work has changed how I hold tension in my body. Forever grateful 🤍',
    image: photo('starmagic-mandala'),
    likes: 128,
    comments: 24,
    liked: false,
  },
  {
    id: 'p2',
    author: { name: 'Leo M.', avatar: avatar(12) },
    tag: 'Breathwork',
    time_ago: '5h',
    text: 'Pyramid breathing before sleep is a game changer. Anyone else feeling the shift this week?',
    image: null,
    likes: 86,
    comments: 12,
    liked: false,
  },
];

/** In-memory comments keyed by post id — handlers append to these so new replies persist. */
export const communityComments: Record<string, CommentDto[]> = {
  p1: [
    {
      id: 'c1',
      author: { name: 'Leo M.', avatar: avatar(12) },
      time_ago: '1h',
      text: 'This landed exactly when I needed it. Thank you for sharing so openly.',
      likes: 12,
    },
    {
      id: 'c2',
      author: { name: 'Sky T.', avatar: avatar(32) },
      time_ago: '2h',
      text: 'Day 30 too — the somatic work changes everything. Sending light.',
      likes: 8,
    },
  ],
  p2: [
    {
      id: 'c3',
      author: { name: 'Amara R.', avatar: avatar(47) },
      time_ago: '1h',
      text: 'Saving this. Pyramid breathing before bed has been transformative.',
      likes: 5,
    },
    {
      id: 'c4',
      author: { name: 'Mira K.', avatar: avatar(5) },
      time_ago: '3h',
      text: 'Trying this tonight. How many rounds do you do?',
      likes: 3,
    },
  ],
};

export const findPost = (id: string): PostDto | undefined => communityPosts.find((p) => p.id === id);

export const threadFor = (id: string): ThreadDto | undefined => {
  const post = findPost(id);
  if (!post) return undefined;
  return { post, comments: communityComments[id] ?? [] };
};

let commentSeq = 100;
/** Builds + persists a new comment (authored as the current user) on the given post. */
export const pushComment = (id: string, text: string): CommentDto => {
  const comment: CommentDto = {
    id: `c${commentSeq++}`,
    author: { name: 'You', avatar: avatar(68) },
    time_ago: 'now',
    text,
    likes: 0,
  };
  (communityComments[id] ??= []).push(comment);
  const post = findPost(id);
  if (post) post.comments += 1;
  return comment;
};

/** Toggles like on a post in place and returns the updated DTO. */
export const toggleLike = (post: PostDto): PostDto => {
  post.liked = !post.liked;
  post.likes = Math.max(0, post.likes + (post.liked ? 1 : -1));
  return post;
};
