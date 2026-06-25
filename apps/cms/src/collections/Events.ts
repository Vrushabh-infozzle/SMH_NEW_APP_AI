import type { CollectionConfig } from 'payload'

export const Events: CollectionConfig = {
  slug: 'events',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'type', 'date'], group: 'Commerce' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', unique: true, admin: { description: 'Stable id, e.g. freq-spa' } },
    {
      name: 'host',
      type: 'group',
      fields: [
        { name: 'name', type: 'text' },
        { name: 'avatar', type: 'text' },
        { name: 'role', type: 'text' },
      ],
    },
    { name: 'date', type: 'text', admin: { description: 'e.g. Jul 24, 2025' } },
    { name: 'time', type: 'text', admin: { description: 'e.g. 6:30 PM' } },
    { name: 'price', type: 'number', defaultValue: 0 },
    { name: 'imageUrl', type: 'text' },
    { name: 'location', type: 'text' },
    { name: 'about', type: 'textarea' },
    { name: 'spotsLeft', type: 'text', admin: { description: 'e.g. 24 spots left' } },
    { name: 'type', type: 'text', admin: { description: 'e.g. Sound bath, Wellness, Massage' } },
    {
      name: 'agenda',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'duration', type: 'text' },
      ],
    },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
