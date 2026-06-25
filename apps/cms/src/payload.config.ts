import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Meditations } from './collections/Meditations'
import { Blog } from './collections/Blog'
import { Wellness } from './collections/Wellness'
import { Events } from './collections/Events'
import { Workshops } from './collections/Workshops'
import { Courses } from './collections/Courses'
import { Playlists } from './collections/Playlists'
import { Vault } from './collections/Vault'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Origins allowed to call the API cross-origin (CORS). Override with CMS_ALLOWED_ORIGINS.
// NOTE: we deliberately do NOT set `csrf` — the admin is same-origin (page + API on the same
// host:port), and a csrf whitelist rejects requests without an Origin header (top-level page
// navigations like GET /admin), which bounces you back to login. SameSite=Lax already protects
// the auth cookie against CSRF.
const ALLOWED_ORIGINS = (
  process.env.CMS_ALLOWED_ORIGINS ??
  'http://localhost:3001,http://192.168.1.71:3001,http://100.93.156.124:3001'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: '· Star Magic CMS' },
  },
  collections: [Users, Media, Categories, Meditations, Blog, Wellness, Events, Workshops, Courses, Playlists, Vault],
  cors: ALLOWED_ORIGINS,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // Same Postgres as the gateway, but Payload owns the isolated `payload` schema
  // so its tables never collide with the Prisma (public-schema) tables.
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    schemaName: 'payload',
    // Self-hosted single instance with no migration history — auto-sync the schema
    // (drizzle push) on boot, in prod too, so the `payload` tables get created.
    push: true,
  }),
  sharp,
})
