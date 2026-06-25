import type { CollectionConfig } from 'payload'

export const Meditations: CollectionConfig = {
  slug: 'meditations',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'type', 'featured'], group: 'Content' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'kicker', type: 'text', defaultValue: 'Meditation' },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'meditation',
      options: ['meditation', 'light_language', 'teaching'],
    },
    { name: 'category', type: 'relationship', relationTo: 'categories' },
    { name: 'duration', type: 'text', admin: { description: 'e.g. 26:26' } },
    { name: 'imageUrl', type: 'text', admin: { description: 'Artwork URL (production poster_image)' } },
    { name: 'posterImageMedium', type: 'text', admin: { description: 'Smaller poster (production poster_image_medium)' } },
    { name: 'audioUrl', type: 'text' },
    { name: 'videoUrl', type: 'text', admin: { description: 'For video teachings (Mystery School) — resolved Vimeo/HLS URL' } },
    { name: 'description', type: 'textarea' },
    { name: 'author', type: 'text', defaultValue: 'Jerry Sargeant' },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'likeCount', type: 'number', defaultValue: 0, admin: { description: 'Production likeCount' } },
    {
      name: 'tierRequired',
      type: 'select',
      defaultValue: 'free',
      options: ['free', 'infinity'],
    },
    { name: 'legacyId', type: 'number', admin: { description: 'WordPress post id (one-time migration mapping)' } },
    { name: 'legacyVimeoId', type: 'text', admin: { description: 'Vimeo id for re-resolving the video URL when it expires' } },
    { name: 'slug', type: 'text', unique: true, admin: { description: 'Optional stable id, e.g. freq-spa' } },
  ],
}
