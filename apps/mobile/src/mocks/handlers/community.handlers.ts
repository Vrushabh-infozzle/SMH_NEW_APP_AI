import { http, HttpResponse } from 'msw';
import { env } from '@/core/config/env';
import { scenarios, delay, LATENCY } from '../scenarios';
import {
  communityStories,
  communityPosts,
  findPost,
  threadFor,
  pushComment,
  toggleLike,
} from '../fixtures/community.fixtures';

const base = env.apiUrl;

export const communityHandlers = [
  http.get(`${base}/community/stories`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ stories: [] });
    return HttpResponse.json({ stories: communityStories });
  }),

  http.get(`${base}/community/feed`, async () => {
    await delay(LATENCY[scenarios.get()]);
    const s = scenarios.get();
    if (s === 'error') return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    if (s === 'empty') return HttpResponse.json({ posts: [] });
    return HttpResponse.json({ posts: communityPosts });
  }),

  http.get(`${base}/community/posts/:id`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Server error' }, { status: 500 });
    const thread = threadFor(String(params.id));
    if (!thread) return HttpResponse.json({ message: 'Post not found' }, { status: 404 });
    return HttpResponse.json(thread);
  }),

  http.post(`${base}/community/posts/:id/like`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not update like.' }, { status: 500 });
    const post = findPost(String(params.id));
    if (!post) return HttpResponse.json({ message: 'Post not found' }, { status: 404 });
    return HttpResponse.json(toggleLike(post));
  }),

  http.post(`${base}/community/posts/:id/comments`, async ({ params, request }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not post your comment.' }, { status: 500 });
    const id = String(params.id);
    if (!findPost(id)) return HttpResponse.json({ message: 'Post not found' }, { status: 404 });
    const body = (await request.json()) as { text?: string };
    const text = (body?.text ?? '').trim();
    if (!text) return HttpResponse.json({ message: 'Comment cannot be empty' }, { status: 422 });
    return HttpResponse.json(pushComment(id, text), { status: 201 });
  }),

  http.post(`${base}/community/posts/:id/report`, async ({ params }) => {
    await delay(LATENCY[scenarios.get()]);
    if (scenarios.get() === 'error')
      return HttpResponse.json({ message: 'Could not submit report.' }, { status: 500 });
    if (!findPost(String(params.id)))
      return HttpResponse.json({ message: 'Post not found' }, { status: 404 });
    return new HttpResponse(null, { status: 204 });
  }),
];
