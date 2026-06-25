import type { CollectionConfig } from 'payload'

export const Blog: CollectionConfig = {
  slug: 'blog',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'featured'], group: 'Content' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', unique: true },
    { name: 'category', type: 'text', defaultValue: 'Wellness' },
    { name: 'imageUrl', type: 'text', admin: { description: 'Hero image URL' } },
    { name: 'readTime', type: 'text', defaultValue: '4 min read' },
    { name: 'excerpt', type: 'textarea' },
    { name: 'authorName', type: 'text', defaultValue: 'Jerry Sargeant' },
    { name: 'authorRole', type: 'text', defaultValue: 'Founder' },
    { name: 'authorAvatar', type: 'text' },
    {
      name: 'body',
      type: 'array',
      labels: { singular: 'Paragraph', plural: 'Paragraphs' },
      fields: [{ name: 'paragraph', type: 'textarea', required: true }],
    },
    { name: 'featured', type: 'checkbox', defaultValue: false },
  ],
}
