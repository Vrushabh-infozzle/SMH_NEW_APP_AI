import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';

const SERVICE_FEE = 4.5;

type Line = { id: string; title: string; subtitle: string; price: number; qty: number; image: string };

const toCartDto = (c: { id: string; title: string; subtitle: string; price: number; qty: number; image: string }): Line => ({
  id: c.id,
  title: c.title,
  subtitle: c.subtitle,
  price: c.price,
  qty: c.qty,
  image: c.image,
});

export async function ordersRoutes(app: FastifyInstance) {
  app.get('/cart', { preHandler: requireAuth }, async (req) => {
    const items = await prisma.cartItem.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { sortOrder: 'asc' },
    });
    return { items: items.map(toCartDto) };
  });

  app.get('/orders', { preHandler: requireAuth }, async (req) => {
    const orders = await prisma.order.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { date: 'desc' },
    });
    return {
      orders: orders.map((o) => ({
        id: o.id,
        items: Array.isArray(o.items) ? o.items : [],
        total: o.total,
        status: o.status,
        date: o.date.toISOString(),
      })),
    };
  });

  app.post('/orders', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const body = (req.body ?? {}) as { items?: Array<{ id: string; qty: number }> };
    const requested = Array.isArray(body.items) ? body.items : [];

    // Resolve each line against the user's cart catalogue; stub unknown ids.
    const catalogue = await prisma.cartItem.findMany({ where: { userId } });
    const byId = new Map(catalogue.map((c) => [c.id, c]));
    const lines: Line[] = requested.map((r) => {
      const c = byId.get(r.id);
      if (c) return { ...toCartDto(c), qty: r.qty };
      return { id: r.id, title: 'Star Magic Event', subtitle: 'Live Session', price: 0, qty: r.qty, image: 'https://picsum.photos/seed/smh-order/240/240' };
    });
    const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
    const total = subtotal + SERVICE_FEE;
    const order = await prisma.order.create({
      data: { id: `ord_${Date.now()}`, userId, items: lines, total, status: 'confirmed' },
    });
    return {
      id: order.id,
      items: lines,
      total: order.total,
      status: order.status,
      date: order.date.toISOString(),
    };
  });
}
