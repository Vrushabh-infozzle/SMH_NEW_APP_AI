import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { relativeCompact } from '../../lib/dates';

type PostRow = {
  id: string; authorName: string; authorAvatar: string; tag: string; text: string;
  image: string | null; likesCount: number; commentsCount: number; createdAt: Date;
};

const toPostDto = (p: PostRow, liked: boolean) => ({
  id: p.id,
  author: { name: p.authorName, avatar: p.authorAvatar },
  tag: p.tag,
  time_ago: relativeCompact(p.createdAt),
  text: p.text,
  image: p.image,
  likes: p.likesCount,
  comments: p.commentsCount,
  liked,
});

export async function communityRoutes(app: FastifyInstance) {
  app.get('/community/stories', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const [stories, views] = await Promise.all([
      prisma.story.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.storyView.findMany({ where: { userId }, select: { storyId: true } }),
    ]);
    const seen = new Set(views.map((v) => v.storyId));
    return { stories: stories.map((s) => ({ id: s.id, name: s.name, avatar: s.avatar, viewed: seen.has(s.id) })) };
  });

  app.get('/community/feed', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const [posts, likes] = await Promise.all([
      prisma.post.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.postLike.findMany({ where: { userId }, select: { postId: true } }),
    ]);
    const liked = new Set(likes.map((l) => l.postId));
    return { posts: posts.map((p) => toPostDto(p, liked.has(p.id))) };
  });

  app.get('/community/posts/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = req.authUser!.id;
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return reply.status(404).send({ message: 'Post not found' });
    const [liked, comments] = await Promise.all([
      prisma.postLike.findUnique({ where: { postId_userId: { postId: id, userId } } }),
      prisma.comment.findMany({ where: { postId: id }, orderBy: { createdAt: 'asc' } }),
    ]);
    return {
      post: toPostDto(post, Boolean(liked)),
      comments: comments.map((c) => ({
        id: c.id,
        author: { name: c.authorName, avatar: c.authorAvatar },
        time_ago: relativeCompact(c.createdAt),
        text: c.text,
        likes: c.likes,
      })),
    };
  });

  app.post('/community/posts/:id/like', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = req.authUser!.id;
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return reply.status(404).send({ message: 'Post not found' });
    const existing = await prisma.postLike.findUnique({ where: { postId_userId: { postId: id, userId } } });
    let liked: boolean;
    if (existing) {
      await prisma.postLike.delete({ where: { postId_userId: { postId: id, userId } } });
      liked = false;
    } else {
      await prisma.postLike.create({ data: { postId: id, userId } });
      liked = true;
    }
    const updated = await prisma.post.update({
      where: { id },
      data: { likesCount: { [liked ? 'increment' : 'decrement']: 1 } },
    });
    return toPostDto({ ...updated, likesCount: Math.max(0, updated.likesCount) }, liked);
  });

  app.post('/community/posts/:id/comments', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = req.authUser!.id;
    const body = (req.body ?? {}) as { text?: string };
    if (!body.text || !body.text.trim()) return reply.status(422).send({ message: 'Comment cannot be empty' });
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return reply.status(404).send({ message: 'Post not found' });
    const me = await prisma.user.findUnique({ where: { id: userId } });
    const comment = await prisma.comment.create({
      data: {
        postId: id,
        authorName: me?.name ?? 'You',
        authorAvatar: me?.image ?? 'https://i.pravatar.cc/150?img=68',
        text: body.text.trim(),
      },
    });
    await prisma.post.update({ where: { id }, data: { commentsCount: { increment: 1 } } });
    return reply.status(201).send({
      id: comment.id,
      author: { name: comment.authorName, avatar: comment.authorAvatar },
      time_ago: relativeCompact(comment.createdAt),
      text: comment.text,
      likes: comment.likes,
    });
  });

  app.post('/community/posts/:id/report', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = req.authUser!.id;
    const body = (req.body ?? {}) as { reason?: string; detail?: string };
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return reply.status(404).send({ message: 'Post not found' });
    await prisma.postReport.create({
      data: { postId: id, reporterId: userId, reason: body.reason ?? '', detail: body.detail ?? '' },
    });
    return reply.status(204).send();
  });
}
