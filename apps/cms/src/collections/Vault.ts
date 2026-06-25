import type { CollectionConfig } from 'payload'

// The downloadable "Vault" catalogue. NOTE: in production the per-user *downloaded* state
// belongs in operational data (a user×item table); this collection is the editorial catalogue.
export const Vault: CollectionConfig = {
  slug: 'vault',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'sizeLabel', 'downloaded'], group: 'Library' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', unique: true },
    { name: 'image', type: 'text', required: true },
    { name: 'sizeLabel', type: 'text', defaultValue: '0 MB', admin: { description: 'e.g. 48 MB' } },
    { name: 'downloaded', type: 'checkbox', defaultValue: false },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
