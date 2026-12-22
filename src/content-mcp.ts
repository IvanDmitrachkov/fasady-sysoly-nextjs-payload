import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { APIError, UnauthorizedError, type PayloadRequest } from 'payload'
import { z } from 'zod'
import { resolveCatalogClassification } from './catalog/classification'
import { catalogGalleryLimit } from './catalog/collection'

const identityFields = {
  id: z.number().int().positive().optional().describe('ID существующей записи. Для новой записи пропустите.'),
  slug: z.string().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional().describe('Адрес новой записи.'),
  title: z.string().trim().min(1).max(200).optional(),
}

const mediaId = z.number().int().positive()
const coverField = mediaId.nullable().optional()
  .describe('ID обложки из find_media или upload_media. null убирает обложку.')

const catalogDraft = z.object({
  ...identityFields,
  category: z.string().max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional()
    .describe('Адрес раздела каталога либо service для услуги или work для примера работы.'),
  description: z.string().trim().min(1).max(5000).optional(),
  cover: coverField.describe('Обложка услуги или примера работы. Для изделия используйте gallery.'),
  thumbnail: mediaId.nullable().optional().describe('ID миниатюры фасада. null убирает миниатюру.'),
  gallery: z.array(mediaId).max(catalogGalleryLimit).optional()
    .describe('Полный список ID фото в порядке показа. Первое фото — основное. [] очищает галерею. Пропустите поле, чтобы сохранить текущую галерею.'),
})

const newsDraft = z.object({
  ...identityFields,
  markdown: z.string().trim().min(1).max(20000).optional(),
  cover: coverField,
})

const mediaSearch = z.object({
  query: z.string().trim().min(1).max(200).describe('Часть имени файла или описания изображения.'),
  page: z.number().int().positive().max(1000).default(1),
  limit: z.number().int().positive().max(50).default(20),
})

const maxMediaMiB = 10
const maxMediaBytes = maxMediaMiB * 1024 * 1024
const mediaMimeTypes = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
} as const

const mediaUpload = z.object({
  filename: z.string().trim().max(200).regex(/^[\p{L}\p{N}][\p{L}\p{N} _.-]*\.(?:jpe?g|png|webp|avif)$/iu)
    .describe('Имя файла с расширением, без пути.'),
  alt: z.string().trim().min(1).max(500).describe('Краткое описание изображения.'),
  base64: z.string().min(4).max(4 * Math.ceil(maxMediaBytes / 3))
    .describe(`Содержимое файла в стандартном Base64 без префикса data:. Максимум ${maxMediaMiB} МиБ до кодирования.`),
})

const priceDraft = z.object({
  id: identityFields.id,
  title: identityFields.title,
  priceGroup: z.number().int().positive().optional().describe('ID раздела прайса из findPriceGroups.'),
  item: z.number().int().positive().nullable().optional().describe('ID изделия или услуги из findCatalog. null удаляет связь с карточкой.'),
  price: z.string().trim().min(1).max(200).optional().describe('Цена с единицей измерения или «по согласованию».'),
  leadTime: z.string().trim().max(200).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
})

function draftResult(doc: { id: number; slug: string; title: string; _status?: string | null }) {
  const { id, slug, title } = doc
  return { content: [{ type: 'text' as const, text: JSON.stringify({ id, slug, title, status: doc._status }) }] }
}

async function validateMedia(req: PayloadRequest, values: (number | null | undefined)[]) {
  const ids = [...new Set(values.filter((value): value is number => typeof value === 'number'))]
  if (!ids.length) return

  const { docs } = await req.payload.find({
    collection: 'media', req, overrideAccess: false, depth: 0,
    where: { id: { in: ids } }, select: { alt: true }, limit: ids.length,
  })
  const found = new Set(docs.map(({ id }) => id))
  const missing = ids.filter((id) => !found.has(id))
  if (missing.length) {
    throw new APIError(`Изображения с ID ${missing.join(', ')} не найдены в медиатеке.`, 400)
  }
}

const catalogDescription = 'Карточки изделий, услуг и примеров работ. Поле kind определяет тип: product, service или work. section указывает раздел изделия, specs хранит характеристики конкретной карточки.'
const sectionsDescription = 'Разделы каталога: slug, название, тексты, изображения и порядок показа. Используйте slug раздела как category при создании черновика изделия.'
const pricesDescription = 'Строки страницы /prices. priceGroup задаёт раздел прайса. Если задан item, опубликованная строка также отображается в карточке изделия или услуги.'
const priceGroupsDescription = 'Справочник разделов прайса с названием и порядком показа. Сами цены хранятся в prices.'
const homepageDescription = 'Содержимое главной страницы: первый экран, быстрые ссылки, подборки и преимущества. Подборки ссылаются на карточки каталога.'
const orderDescription = 'Инструкция на странице /order. Текст и ссылки хранятся в поле instructions. Доставка и гарантия берутся из site-settings.'
const newsDescription = 'Новости с заголовком, датой, обложкой и текстом. Публичные страницы находятся под /news.'

const productionMcpUrl = 'https://fasady-sysoly.ru/api/mcp'
const connectionInstructions = [
  `Адрес MCP рабочего сайта: ${productionMcpUrl}.`,
  'Включите ключ и отметьте нужные разрешения. В настройках MCP-клиента укажите адрес сервера и используйте ключ как Bearer-токен.',
]

const siteInstructions = [
  'Вы подключены к редакционной CMS сайта «Фасады Сысолы».',
  ...connectionInstructions,
  catalogDescription,
  sectionsDescription,
  pricesDescription,
  priceGroupsDescription,
  homepageDescription,
  orderDescription,
  newsDescription,
  'site-settings хранит контакты, график, доставку и гарантию. Этот раздел редактируется в админке Payload.',
  'Медиатека media хранит изображения, на которые ссылаются карточки и страницы. find_media ищет по имени файла или описанию, upload_media загружает изображение. Оба инструмента возвращают ID и публичный URL. Передайте ID в save_news_draft или save_catalog_draft, чтобы привязать изображение.',
  'Для правки существующей карточки или новости сначала найдите запись по slug и используйте её ID. Инструменты save_catalog_draft, save_news_draft и save_price_draft сохраняют черновики. Публикация выполняется в админке.',
  'Поиск с редакционным ключом может вернуть черновики. Проверяйте _status, когда отвечаете о содержимом публичного сайта.',
].join('\n')

export const contentMcp = mcpPlugin({
  collections: {
    catalog: { description: catalogDescription, enabled: { find: true } },
    'catalog-sections': { description: sectionsDescription, enabled: { find: true } },
    prices: { description: pricesDescription, enabled: { find: true } },
    'price-groups': { description: priceGroupsDescription, enabled: { find: true } },
    news: { description: newsDescription, enabled: { find: true } },
  },
  globals: {
    homepage: { description: homepageDescription, enabled: { find: true } },
    'order-page': { description: orderDescription, enabled: { find: true } },
  },
  overrideApiKeyCollection: (collection) => ({
    ...collection,
    labels: { singular: 'Ключ MCP', plural: 'Ключи MCP' },
    admin: { ...collection.admin, description: connectionInstructions.join(' ') },
    fields: collection.fields.map((field) => field.type !== 'collapsible' ? field : {
      ...field,
      fields: field.fields.map((child) =>
        child.type === 'group' && 'name' in child && child.name === 'payload-mcp-tool'
          ? {
              ...child,
              fields: child.fields.map((tool) => tool.type === 'checkbox'
                ? { ...tool, defaultValue: false }
                : tool),
            }
          : child),
    }),
  }),
  overrideAuth: async (_req, resolveKey) => {
    const key = await resolveKey()
    if (key.enableAPIKey !== true) throw new UnauthorizedError()
    return key
  },
  mcp: {
    serverOptions: { instructions: siteInstructions },
    tools: [
      {
        name: 'find_media',
        description: 'Найти изображения по части имени файла или описания. Возвращает ID, имя файла, описание и публичный URL.',
        parameters: mediaSearch.shape,
        handler: async (args, req) => {
          const { query, page, limit } = mediaSearch.parse(args)
          const { docs, totalDocs, hasNextPage } = await req.payload.find({
            collection: 'media', req, overrideAccess: false, depth: 0, page, limit, sort: '-id',
            where: { or: [{ filename: { contains: query } }, { alt: { contains: query } }] },
            select: { filename: true, alt: true, url: true },
          })
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ docs, page, totalDocs, hasNextPage }) }],
          }
        },
      },
      {
        name: 'upload_media',
        description: `Загрузить JPEG, PNG, WebP или AVIF размером до ${maxMediaMiB} МиБ в медиатеку. Файл будет доступен по публичному URL.`,
        parameters: mediaUpload.shape,
        handler: async (args, req) => {
          const { filename, alt, base64 } = mediaUpload.parse(args)
          const data = Buffer.from(base64, 'base64')
          if (data.length === 0 || data.length > maxMediaBytes || data.toString('base64') !== base64) {
            throw new APIError(`Передайте файл размером до ${maxMediaMiB} МиБ в стандартном Base64.`, 400)
          }
          const extension = filename.slice(filename.lastIndexOf('.') + 1).toLowerCase() as keyof typeof mediaMimeTypes
          const { id, url, filename: savedFilename } = await req.payload.create({
            collection: 'media',
            req,
            overrideAccess: false,
            depth: 0,
            data: { alt },
            file: { name: filename, data, size: data.length, mimetype: mediaMimeTypes[extension] },
          })
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ id, url, filename: savedFilename }) }],
          }
        },
      },
      {
        name: 'save_catalog_draft',
        description: 'Создать черновик карточки или изменить заголовок, описание и изображения. Для новой записи нужны slug, title, category и description. Для изделия возьмите slug раздела из findCatalogSections. Для правки нужен ID из findCatalog.',
        parameters: catalogDraft.shape,
        handler: async (args, req) => {
          const { id, slug, category, gallery, ...fields } = catalogDraft.parse(args)
          const data = { ...fields, gallery: gallery?.map((image) => ({ image })), _status: 'draft' as const }
          const operation = { collection: 'catalog' as const, req, draft: true as const, overrideAccess: false, depth: 0 }
          if (id !== undefined) {
            if (slug || category || (gallery === undefined && !Object.values(fields).some((value) => value !== undefined))) {
              throw new APIError('При правке укажите ID и хотя бы одно изменение заголовка, описания или изображения.', 400)
            }
            if (fields.cover !== undefined) {
              const entry = await req.payload.findByID({ ...operation, id, select: { kind: true } })
              if (entry.kind === 'product') throw new APIError('Для фотографий изделия используйте gallery.', 400)
            }
            await validateMedia(req, [fields.cover, fields.thumbnail, ...(gallery ?? [])])
            return draftResult(await req.payload.update({ ...operation, id, data }))
          }
          if (!slug || !fields.title || !category || !fields.description) {
            throw new APIError('Укажите адрес, название, раздел и описание новой записи.', 400)
          }
          const classification = await resolveCatalogClassification(req.payload, category, req)
          if (classification.kind === 'product' && fields.cover !== undefined) {
            throw new APIError('Для фотографий изделия используйте gallery.', 400)
          }
          await validateMedia(req, [fields.cover, fields.thumbnail, ...(gallery ?? [])])
          return draftResult(await req.payload.create({
            ...operation, data: {
              ...data, slug,
              ...classification,
            },
          }))
        },
      },
      {
        name: 'save_price_draft',
        description: 'Создать черновик строки прайса или сохранить правки существующей. Для новой строки нужны title, priceGroup и price. Для правки нужен ID из findPrices. Публикация выполняется в админке.',
        parameters: priceDraft.shape,
        handler: async (args, req) => {
          const { id, ...fields } = priceDraft.parse(args)
          const operation = { collection: 'prices' as const, req, draft: true as const, overrideAccess: false, depth: 0 }
          if (id === undefined && (!fields.title || !fields.priceGroup || !fields.price)) {
            throw new APIError('Укажите название строки, раздел прайса и цену.', 400)
          }
          if (id !== undefined && !Object.values(fields).some((value) => value !== undefined)) {
            throw new APIError('Укажите хотя бы одно поле для правки.', 400)
          }
          if (fields.priceGroup !== undefined) {
            await req.payload.findByID({
              collection: 'price-groups', id: fields.priceGroup, req, overrideAccess: false, depth: 0,
            })
          }
          if (typeof fields.item === 'number') {
            const item = await req.payload.findByID({
              collection: 'catalog', id: fields.item, req, overrideAccess: false, depth: 0,
            })
            if (item.kind !== 'product' && item.kind !== 'service') {
              throw new APIError('Связь возможна только с изделием или услугой.', 400)
            }
          }
          const data = { ...fields, _status: 'draft' as const }
          const row = id === undefined
            ? await req.payload.create({ ...operation, data })
            : await req.payload.update({ ...operation, id, data })
          return {
            content: [{
              type: 'text' as const,
              text: JSON.stringify({ id: row.id, title: row.title, price: row.price, status: row._status }),
            }],
          }
        },
      },
      {
        name: 'save_news_draft',
        description: 'Создать черновик новости или изменить заголовок, текст и обложку. Для новой записи нужны slug, title и markdown. Для правки нужен ID из findNews.',
        parameters: newsDraft.shape,
        handler: async (args, req) => {
          const { id, title, slug, markdown, cover } = newsDraft.parse(args)
          const operation = { collection: 'news' as const, req, draft: true, overrideAccess: false, depth: 0 }
          const body = markdown ? convertMarkdownToLexical({
            editorConfig: await editorConfigFactory.default({ config: req.payload.config }),
            markdown,
          }) : undefined
          if (id !== undefined) {
            if (slug || (!title && !body && cover === undefined)) {
              throw new APIError('При правке укажите ID и новый заголовок, текст или обложку.', 400)
            }
            await validateMedia(req, [cover])
            return draftResult(await req.payload.update({
              ...operation, id, data: { title, body, cover, _status: 'draft' },
            }))
          }
          if (!slug || !title || !body) {
            throw new APIError('Укажите адрес, заголовок и текст новой новости.', 400)
          }
          await validateMedia(req, [cover])
          return draftResult(await req.payload.create({
            ...operation, data: { slug, title, body, cover, publishedAt: new Date().toISOString(), _status: 'draft' },
          }))
        },
      },
    ],
  },
})
