import type { CollectionConfig } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'key', 'order'], group: 'Content' },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, admin: { description: 'Slug the app uses (e.g. meditation)' } },
    { name: 'title', type: 'text', required: true },
    { name: 'icon', type: 'text', defaultValue: 'Sparkles', admin: { description: 'Lucide icon name' } },
    { name: 'imageUrl', type: 'text', admin: { description: 'Cover image URL' } },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
