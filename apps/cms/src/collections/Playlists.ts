import type { CollectionConfig } from 'payload'

export const Playlists: CollectionConfig = {
  slug: 'playlists',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'trackCount'], group: 'Library' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', unique: true, admin: { description: 'Stable id, e.g. deep-sleep' } },
    { name: 'coverImage', type: 'text', admin: { description: 'Cover URL (leave blank to use the icon tile)' } },
    { name: 'icon', type: 'text', admin: { description: 'Lucide icon when no cover, e.g. Heart, ListMusic' } },
    { name: 'trackCount', type: 'number', defaultValue: 0, admin: { description: 'Count shown in the list view' } },
    { name: 'order', type: 'number', defaultValue: 0 },
    {
      name: 'tracks',
      type: 'array',
      labels: { singular: 'Track', plural: 'Tracks' },
      fields: [
        { name: 'trackId', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'artist', type: 'text', defaultValue: 'Star Magic' },
        { name: 'duration', type: 'text', admin: { description: 'Display string, e.g. 52 min or 2:24' } },
        { name: 'artwork', type: 'text' },
        { name: 'downloaded', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
}
