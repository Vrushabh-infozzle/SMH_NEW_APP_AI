import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';

// Static for Phase 3 (low-churn legal/FAQ). Moves into the CMS later. Public (also shown pre-auth).
const FAQ = [
  { category: 'Membership & Billing', q: 'How do I upgrade my plan?', a: 'Go to Profile → Manage Subscription and choose Infinity.' },
  { category: 'App Access', q: 'Can I listen offline?', a: 'Download meditations to your Vault to listen without a connection.' },
  { category: 'Meditation & Content', q: 'How often is new content added?', a: 'New meditations and teachings are released every week.' },
  { category: 'Account & Privacy', q: 'How do I delete my account?', a: 'Profile → Edit Profile → Delete Account. This is permanent.' },
];

const LEGAL: Record<string, { title: string; updated: string; sections: { heading: string; body: string }[] }> = {
  terms: {
    title: 'Terms & Conditions',
    updated: 'June 2026',
    sections: [
      { heading: 'Using Star Magic', body: 'Star Magic provides guided meditations, breathwork and teachings for personal use.' },
      { heading: 'Subscriptions', body: 'Infinity subscriptions auto-renew and can be cancelled anytime from your profile.' },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'June 2026',
    sections: [
      { heading: 'Data we collect', body: 'Your account details and practice activity to personalise your journey.' },
      { heading: 'How we use it', body: 'To power recommendations and improve the app. We never sell your data.' },
    ],
  },
};

export async function supportRoutes(app: FastifyInstance) {
  app.get('/support/faq', async () => ({ items: FAQ }));
  app.get('/support/legal/:kind', async (req, reply) => {
    const { kind } = req.params as { kind: string };
    const doc = LEGAL[kind];
    if (!doc) return reply.status(404).send({ message: 'Document not found' });
    return doc;
  });

  // Get-Help ticket (F3.9). Stores device diagnostics; returns an ack.
  app.post('/support/tickets', { preHandler: requireAuth }, async (req, reply) => {
    const b = (req.body ?? {}) as {
      subject?: string;
      message?: string;
      email?: string;
      category?: string;
      device_info?: unknown;
    };
    if (!b.subject || !b.message)
      return reply.status(422).send({ message: 'Subject and message are required' });
    const ticket = await prisma.supportTicket.create({
      data: {
        userId: req.authUser!.id,
        subject: b.subject,
        message: b.message,
        email: b.email ?? req.authUser!.email ?? '',
        category: b.category ?? null,
        deviceInfo: (b.device_info ?? {}) as object,
      },
    });
    return reply.status(201).send({
      id: ticket.id,
      status: ticket.status,
      subject: ticket.subject,
      created_at: ticket.createdAt.toISOString(),
    });
  });
}
