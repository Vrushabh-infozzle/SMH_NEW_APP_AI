import type { CollectionConfig } from 'payload'

export const Wellness: CollectionConfig = {
  slug: 'wellness',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'kind', 'duration'], group: 'Content' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'kind', type: 'select', required: true, defaultValue: 'exercise', options: ['exercise', 'yoga'] },
    { name: 'kicker', type: 'text', admin: { description: 'e.g. Cardio, Restorative' } },
    { name: 'duration', type: 'text', admin: { description: 'e.g. 24 min' } },
    { name: 'imageUrl', type: 'text' },
    { name: 'videoUrl', type: 'text', admin: { description: 'Resolved Vimeo/HLS playback URL' } },
    { name: 'legacyVimeoId', type: 'text', admin: { description: 'Vimeo id for re-resolving when the URL expires' } },
    { name: 'slug', type: 'text', unique: true, admin: { description: 'Stable id, e.g. cardio-core' } },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
