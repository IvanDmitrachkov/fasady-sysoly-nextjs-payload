import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { ru } from '@payloadcms/translations/languages/ru'
import { buildConfig, type Access } from 'payload'

const configDir = dirname(fileURLToPath(import.meta.url))
const dataDir = resolve(process.env.DATA_DIR || 'data')
mkdirSync(dataDir, { recursive: true })

const signedIn: Access = ({ req }) => Boolean(req.user)
const published: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
  admin: { user: 'users', importMap: { baseDir: configDir } },
  i18n: { fallbackLanguage: 'ru', supportedLanguages: { ru } },
  editor: lexicalEditor(),
  db: sqliteAdapter({
    client: { url: pathToFileURL(join(dataDir, 'payload.db')).href },
    migrationDir: join(process.cwd(), 'src/migrations'),
  }),
  typescript: { outputFile: join(configDir, 'payload-types.ts') },
  collections: [
    {
      slug: 'users',
      auth: true,
      admin: { useAsTitle: 'email' },
      fields: [],
    },
    {
      slug: 'media',
      labels: { singular: 'Изображение', plural: 'Изображения' },
      access: { read: () => true, create: signedIn, update: signedIn, delete: signedIn },
      upload: {
        staticDir: join(dataDir, 'media'),
        mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
      },
      fields: [{ name: 'alt', label: 'Описание изображения', type: 'text', required: true }],
    },
    {
      slug: 'news',
      labels: { singular: 'Новость', plural: 'Новости' },
      admin: { useAsTitle: 'title', defaultColumns: ['title', 'publishedAt', '_status'] },
      access: { read: published, create: signedIn, update: signedIn, delete: signedIn },
      versions: { drafts: true },
      fields: [
        { name: 'title', label: 'Заголовок', type: 'text', required: true },
        {
          name: 'slug',
          label: 'Адрес',
          type: 'text',
          required: true,
          unique: true,
          validate: (value: string | null | undefined) =>
            Boolean(value && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
            'Используйте строчные латинские буквы и цифры, разделённые дефисом.',
        },
        { name: 'publishedAt', label: 'Дата публикации', type: 'date', required: true },
        { name: 'cover', label: 'Обложка', type: 'upload', relationTo: 'media' },
        { name: 'body', label: 'Текст новости', type: 'richText', required: true },
      ],
    },
  ],
})
