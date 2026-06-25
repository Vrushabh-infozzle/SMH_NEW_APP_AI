import type { CollectionConfig } from 'payload'

export const Courses: CollectionConfig = {
  slug: 'courses',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'accessType', 'price'], group: 'Commerce' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', unique: true, admin: { description: 'Stable id, e.g. introductory-healing-training' } },
    { name: 'instructor', type: 'text', defaultValue: 'Star Magic' },
    { name: 'cover', type: 'text', admin: { description: 'Card image (production image_url)' } },
    { name: 'durationLabel', type: 'text', admin: { description: 'e.g. 1h 49m' } },
    { name: 'description', type: 'textarea' },
    { name: 'order', type: 'number', defaultValue: 0 },

    // ── Access / catalog (mirrors the production "workshop_resource" shape) ──
    {
      name: 'accessType',
      type: 'select',
      required: true,
      defaultValue: 'membership',
      options: [
        { label: 'Free', value: 'free' },
        { label: 'Infinity Membership', value: 'membership' },
        { label: 'One-off purchase', value: 'purchase' },
      ],
      admin: {
        description:
          'membership = unlocked for Infinity Members · purchase = bought individually (Tutor/Woo) · free = open',
      },
    },
    {
      name: 'price',
      type: 'text',
      admin: { description: 'Display price for purchase courses, e.g. £17.00 (empty = included with membership)' },
    },
    {
      name: 'lockedMessage',
      type: 'textarea',
      admin: { description: 'Shown to users without access (production message_for_no_access)' },
    },

    // ── Legacy migration ids (one-time import from starmagichealing.org) ──
    {
      type: 'collapsible',
      label: 'Legacy / migration',
      admin: { initCollapsed: true },
      fields: [
        { name: 'legacyPostId', type: 'number', admin: { description: 'WordPress post_id' } },
        { name: 'lmsProvider', type: 'text', admin: { description: 'course_created_under, e.g. Tutor' } },
        { name: 'legacyCourseId', type: 'text', admin: { description: 'Tutor LMS course_id' } },
        { name: 'legacyProductId', type: 'text', admin: { description: 'WooCommerce product_id' } },
        { name: 'rolePermission', type: 'text', admin: { description: 'resource_role_permission slug' } },
      ],
    },

    // ── Unlocked content: modules → lessons (videos surfaced once the user has access) ──
    {
      name: 'modules',
      type: 'array',
      labels: { singular: 'Module', plural: 'Modules' },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'lessons',
          type: 'array',
          labels: { singular: 'Lesson', plural: 'Lessons' },
          fields: [
            { name: 'lessonId', type: 'text', required: true, admin: { description: 'Stable id, e.g. al-l1' } },
            { name: 'title', type: 'text', required: true },
            { name: 'durationLabel', type: 'text', admin: { description: 'e.g. 12 min' } },
            { name: 'videoUrl', type: 'text' },
          ],
        },
      ],
    },
  ],
}
