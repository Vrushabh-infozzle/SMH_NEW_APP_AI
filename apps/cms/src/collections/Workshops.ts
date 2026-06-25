import type { CollectionConfig } from 'payload'

export const Workshops: CollectionConfig = {
  slug: 'workshops',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'date', 'included'], group: 'Commerce' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', unique: true },
    { name: 'subtitle', type: 'text' },
    { name: 'date', type: 'text', admin: { description: 'e.g. Jul 24, 2025 · 4:30 PM' } },
    { name: 'imageUrl', type: 'text' },
    { name: 'included', type: 'checkbox', defaultValue: false },
    { name: 'subscription', type: 'checkbox', defaultValue: false },
    { name: 'shareUrl', type: 'text' },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
