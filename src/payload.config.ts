import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { ru } from '@payloadcms/translations/languages/ru'
import { buildConfig, type Access } from 'payload'
import sharp from 'sharp'
import { catalogCollection } from './catalog/collection'
import { contentMcp } from './content-mcp'
import { catalogSections, homepage, orderPage, priceGroups, siteSettings } from './site/config'

const configDir = dirname(fileURLToPath(import.meta.url))
const dataDir = resolve(process.env.DATA_DIR || 'data')
mkdirSync(dataDir, { recursive: true })

const signedIn: Access = ({ req }) => Boolean(req.user)
const published: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
  sharp,
  admin: { user: 'users', importMap: { baseDir: configDir } },
  i18n: { fallbackLanguage: 'ru', supportedLanguages: { ru } },
  editor: lexicalEditor(),
  plugins: [contentMcp],
  db: sqliteAdapter({
    push: process.env.PAYLOAD_SQLITE_PUSH !== 'false',
    client: { url: pathToFileURL(join(dataDir, 'payload.db')).href },
    migrationDir: join(process.cwd(), 'src/migrations'),
  }),
  typescript: { outputFile: join(configDir, 'payload-types.ts') },
  globals: [siteSettings, homepage, orderPage],
  collections: [
    catalogCollection,
    catalogSections,
    priceGroups,
    {
      slug: 'prices',
      labels: { singular: 'Строка прайса', plural: 'Прайс-лист' },
      admin: {
        description: 'Цены, сроки и условия для страницы «Прайс-лист». Привяжите строку к изделию или услуге, чтобы цена и срок также отображались в карточке.',
        useAsTitle: 'title',
        defaultColumns: ['title', 'priceGroup', 'price', 'leadTime', '_status'],
      },
      access: { read: published, create: signedIn, update: signedIn, delete: signedIn },
      versions: { drafts: true },
      fields: [
        { name: 'group', type: 'text', admin: { hidden: true } },
        { name: 'priceGroup', label: 'Раздел прайса', type: 'relationship', relationTo: 'price-groups', required: true, index: true },
        { name: 'title', label: 'Название строки прайса', type: 'text', required: true },
        {
          name: 'item',
          label: 'Карточка изделия или услуги',
          type: 'relationship',
          relationTo: 'catalog',
          index: true,
          filterOptions: { kind: { in: ['product', 'service'] } },
          admin: { description: 'Если выбрать карточку, цена и срок также появятся на её странице.' },
        },
        { name: 'price', label: 'Цена и единица измерения', type: 'text', required: true },
        { name: 'leadTime', label: 'Срок', type: 'text' },
        { name: 'notes', label: 'Условия и примечания', type: 'textarea' },
        { name: 'position', label: 'Порядок показа', type: 'number', defaultValue: 100 },
      ],
    },
    {
      slug: 'users',
      auth: true,
      admin: {
        description: 'Учётные записи для входа в админку сайта.',
        useAsTitle: 'email',
      },
      fields: [],
    },
    {
      slug: 'media',
      labels: { singular: 'Изображение', plural: 'Изображения' },
      admin: { description: 'Медиатека сайта. Загружайте сюда фотографии изделий, обложки новостей и изображения для страниц.' },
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
      admin: {
        description: 'Публикации для раздела «Новости». У каждой новости есть своя страница. Черновики видны в админке.',
        useAsTitle: 'title',
        defaultColumns: ['title', 'publishedAt', '_status'],
      },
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
