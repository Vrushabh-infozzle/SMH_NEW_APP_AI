import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { cmsBlogPosts, cmsFindBlog, toBlogDto } from '../../lib/cms';

export async function blogRoutes(app: FastifyInstance) {
  // Reads come from Payload CMS (F3.1/F3.8); the per-user bookmark stays in Postgres.
  app.get('/blog', { preHandler: requireAuth }, async () => {
    const posts = await cmsBlogPosts();
    return { posts: posts.map(toBlogDto) };
  });

  app.get('/blog/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const b = await cmsFindBlog(id);
    if (!b) return reply.status(404).send({ message: 'Post not found' });
    return toBlogDto(b);
  });

  // Toggle bookmark (F3.8). Returns the new saved state.
  app.post('/blog/:id/save', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = req.authUser!.id;
    const post = await cmsFindBlog(id);
    if (!post) return reply.status(404).send({ message: 'Post not found' });
    const existing = await prisma.blogSave.findUnique({ where: { userId_postId: { userId, postId: id } } });
    if (existing) {
      await prisma.blogSave.delete({ where: { userId_postId: { userId, postId: id } } });
      return { id, saved: false };
    }
    await prisma.blogSave.create({ data: { userId, postId: id } });
    return { id, saved: true };
  });
}
