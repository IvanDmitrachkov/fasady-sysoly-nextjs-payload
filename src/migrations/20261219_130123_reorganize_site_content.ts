import { join } from 'node:path'
import type { Homepage } from '../payload-types'
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

const editorialSections = [
  {
    value: 'straight',
    title: 'Прямые фасады',
    description: 'Гладкие плоскости и чёткие линии. Здесь характер кухни задают цвет, фактура и пропорции.',
    image: 'straight',
    atmosphere: 'Мягкий свет, спокойные оттенки и чистые линии. Такая кухня оставляет пространство для дерева, камня и любимых вещей.',
  },
  {
    value: 'handles',
    title: 'Интегрированная ручка',
    description: 'Ручка становится частью фасада. Профиль даёт удобный захват и оставляет лицевую поверхность цельной.',
    image: 'handles',
    detail: 'handles-detail',
    atmosphere: 'Тёплое дерево, длинная линия ящиков и тонкая тень там, где рука открывает фасад.',
  },
  {
    value: 'milled',
    title: 'Фасады с фрезеровкой',
    description: 'Фрезеровка — это рельеф, вырезанный на поверхности фасада. Рамка подчёркивает контур дверцы, а волны создают мягкие тени при боковом свете.',
    image: 'hero',
    atmosphere: 'В боковом свете неглубокие линии проступают на матовой поверхности. К вечеру тени становятся длиннее, и кухня выглядит иначе.',
  },
  {
    value: 'radius',
    title: 'Радиусные фасады',
    description: 'Плавный изгиб смягчает углы гарнитура. Радиус и размеры согласуем по проекту.',
    image: 'radius',
    atmosphere: 'Мягкий изгиб меняет силуэт кухни. Остров выглядит по-разному, когда обходишь его с разных сторон.',
  },
  {
    value: 'worktops',
    title: 'Столешницы',
    description: 'Подберите размеры, цвет и отделку столешницы под фасады и планировку кухни.',
    image: 'worktop-detail',
    atmosphere: 'Тёплый оттенок камня, тонкие прожилки и мягкая кромка. Детали, которые замечаешь, когда подходишь ближе.',
  },
] as const

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`catalog_sections\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`description\` text NOT NULL,
  	\`intro\` text NOT NULL,
  	\`cover_id\` integer,
  	\`detail_id\` integer,
  	\`position\` numeric DEFAULT 100,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`detail_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`catalog_sections_slug_idx\` ON \`catalog_sections\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`catalog_sections_cover_idx\` ON \`catalog_sections\` (\`cover_id\`);`)
  await db.run(sql`CREATE INDEX \`catalog_sections_detail_idx\` ON \`catalog_sections\` (\`detail_id\`);`)
  await db.run(sql`CREATE INDEX \`catalog_sections_updated_at_idx\` ON \`catalog_sections\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`catalog_sections_created_at_idx\` ON \`catalog_sections\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`price_groups\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`position\` numeric DEFAULT 100,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`price_groups_title_idx\` ON \`price_groups\` (\`title\`);`)
  await db.run(sql`CREATE INDEX \`price_groups_updated_at_idx\` ON \`price_groups\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`price_groups_created_at_idx\` ON \`price_groups\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`site_settings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`phone\` text NOT NULL,
  	\`email\` text NOT NULL,
  	\`address\` text NOT NULL,
  	\`schedule\` text NOT NULL,
  	\`social_url\` text,
  	\`delivery\` text NOT NULL,
  	\`warranty\` text NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`homepage_quick_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	\`type\` text DEFAULT 'content' NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_quick_links_order_idx\` ON \`homepage_quick_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_quick_links_parent_id_idx\` ON \`homepage_quick_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_milling_models\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`item_id\` integer,
  	\`label\` text,
  	\`image_id\` integer,
  	FOREIGN KEY (\`item_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_milling_models_order_idx\` ON \`homepage_milling_models\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_milling_models_parent_id_idx\` ON \`homepage_milling_models\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_milling_models_item_idx\` ON \`homepage_milling_models\` (\`item_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_milling_models_image_idx\` ON \`homepage_milling_models\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_services_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`item_id\` integer,
  	\`label\` text,
  	\`image_id\` integer,
  	FOREIGN KEY (\`item_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_services_items_order_idx\` ON \`homepage_services_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_services_items_parent_id_idx\` ON \`homepage_services_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_services_items_item_idx\` ON \`homepage_services_items\` (\`item_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_services_items_image_idx\` ON \`homepage_services_items\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_benefits\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`description\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_benefits_order_idx\` ON \`homepage_benefits\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_benefits_parent_id_idx\` ON \`homepage_benefits\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text NOT NULL,
  	\`hero_description\` text NOT NULL,
  	\`hero_left_id\` integer,
  	\`hero_top_id\` integer,
  	\`hero_side_id\` integer,
  	\`milling_title\` text NOT NULL,
  	\`milling_description\` text NOT NULL,
  	\`milling_section_id\` integer,
  	\`milling_link_label\` text NOT NULL,
  	\`milling_cover_id\` integer,
  	\`handles_title\` text NOT NULL,
  	\`handles_description\` text NOT NULL,
  	\`handles_section_id\` integer,
  	\`handles_link_label\` text NOT NULL,
  	\`handles_cover_id\` integer,
  	\`handles_detail_id\` integer,
  	\`radius_title\` text NOT NULL,
  	\`radius_description\` text NOT NULL,
  	\`radius_section_id\` integer,
  	\`radius_link_label\` text NOT NULL,
  	\`radius_cover_id\` integer,
  	\`services_title\` text NOT NULL,
  	\`services_link_label\` text NOT NULL,
  	\`contacts_image_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_left_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`hero_top_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`hero_side_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`milling_section_id\`) REFERENCES \`catalog_sections\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`milling_cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`handles_section_id\`) REFERENCES \`catalog_sections\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`handles_cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`handles_detail_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`radius_section_id\`) REFERENCES \`catalog_sections\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`radius_cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`contacts_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_hero_hero_left_idx\` ON \`homepage\` (\`hero_left_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_hero_hero_top_idx\` ON \`homepage\` (\`hero_top_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_hero_hero_side_idx\` ON \`homepage\` (\`hero_side_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_milling_milling_section_idx\` ON \`homepage\` (\`milling_section_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_milling_milling_cover_idx\` ON \`homepage\` (\`milling_cover_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_handles_handles_section_idx\` ON \`homepage\` (\`handles_section_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_handles_handles_cover_idx\` ON \`homepage\` (\`handles_cover_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_handles_handles_detail_idx\` ON \`homepage\` (\`handles_detail_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_radius_radius_section_idx\` ON \`homepage\` (\`radius_section_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_radius_radius_cover_idx\` ON \`homepage\` (\`radius_cover_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_contacts_image_idx\` ON \`homepage\` (\`contacts_image_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`catalog_id\` integer,
  	\`catalog_sections_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`catalog_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`catalog_sections_id\`) REFERENCES \`catalog_sections\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_rels_order_idx\` ON \`homepage_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_rels_parent_idx\` ON \`homepage_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_rels_path_idx\` ON \`homepage_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`homepage_rels_catalog_id_idx\` ON \`homepage_rels\` (\`catalog_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_rels_catalog_sections_id_idx\` ON \`homepage_rels\` (\`catalog_sections_id\`);`)
  await db.run(sql`ALTER TABLE \`catalog\` ADD \`kind\` text;`)
  await db.run(sql`ALTER TABLE \`catalog\` ADD \`section_id\` integer REFERENCES catalog_sections(id);`)
  await db.run(sql`CREATE INDEX \`catalog_kind_idx\` ON \`catalog\` (\`kind\`);`)
  await db.run(sql`CREATE INDEX \`catalog_section_idx\` ON \`catalog\` (\`section_id\`);`)
  await db.run(sql`ALTER TABLE \`_catalog_v\` ADD \`version_kind\` text;`)
  await db.run(sql`ALTER TABLE \`_catalog_v\` ADD \`version_section_id\` integer REFERENCES catalog_sections(id);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_kind_idx\` ON \`_catalog_v\` (\`version_kind\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_section_idx\` ON \`_catalog_v\` (\`version_section_id\`);`)
  await db.run(sql`ALTER TABLE \`prices\` ADD \`price_group_id\` integer REFERENCES price_groups(id);`)
  await db.run(sql`CREATE INDEX \`prices_price_group_idx\` ON \`prices\` (\`price_group_id\`);`)
  await db.run(sql`ALTER TABLE \`_prices_v\` ADD \`version_price_group_id\` integer REFERENCES price_groups(id);`)
  await db.run(sql`CREATE INDEX \`_prices_v_version_version_price_group_idx\` ON \`_prices_v\` (\`version_price_group_id\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`catalog_sections_id\` integer REFERENCES catalog_sections(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`price_groups_id\` integer REFERENCES price_groups(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_catalog_sections_id_idx\` ON \`payload_locked_documents_rels\` (\`catalog_sections_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_price_groups_id_idx\` ON \`payload_locked_documents_rels\` (\`price_groups_id\`);`)
  await initializeContent({ db, payload, req })

}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE homepage_rels;`)
  await db.run(sql`DROP TABLE homepage_quick_links;`)
  await db.run(sql`DROP TABLE homepage_milling_models;`)
  await db.run(sql`DROP TABLE homepage_services_items;`)
  await db.run(sql`DROP TABLE homepage_benefits;`)
  await db.run(sql`DROP TABLE homepage;`)
  await db.run(sql`DROP TABLE site_settings;`)

  await db.run(sql`DROP INDEX catalog_kind_idx;`)
  await db.run(sql`DROP INDEX catalog_section_idx;`)
  await db.run(sql`DROP INDEX _catalog_v_version_version_kind_idx;`)
  await db.run(sql`DROP INDEX _catalog_v_version_version_section_idx;`)
  await db.run(sql`DROP INDEX prices_price_group_idx;`)
  await db.run(sql`DROP INDEX _prices_v_version_version_price_group_idx;`)
  await db.run(sql`DROP INDEX payload_locked_documents_rels_catalog_sections_id_idx;`)
  await db.run(sql`DROP INDEX payload_locked_documents_rels_price_groups_id_idx;`)
  await db.run(sql`ALTER TABLE catalog DROP COLUMN kind;`)
  await db.run(sql`ALTER TABLE catalog DROP COLUMN section_id;`)
  await db.run(sql`ALTER TABLE _catalog_v DROP COLUMN version_kind;`)
  await db.run(sql`ALTER TABLE _catalog_v DROP COLUMN version_section_id;`)
  await db.run(sql`ALTER TABLE prices DROP COLUMN price_group_id;`)
  await db.run(sql`ALTER TABLE _prices_v DROP COLUMN version_price_group_id;`)
  await db.run(sql`ALTER TABLE payload_locked_documents_rels DROP COLUMN catalog_sections_id;`)
  await db.run(sql`ALTER TABLE payload_locked_documents_rels DROP COLUMN price_groups_id;`)
  await db.run(sql`DROP TABLE catalog_sections;`)
  await db.run(sql`DROP TABLE price_groups;`)
}

async function initializeContent({ db, payload, req }: Pick<MigrateUpArgs, 'db' | 'payload' | 'req'>) {
  const images = new Map<string, number>()
  async function image(name: string, alt: string) {
    const known = images.get(name)
    if (known !== undefined) return known

    const filename = 'promo-' + name + '.webp'
    const { docs: [existing] } = await payload.find({
      collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0, req,
    })
    const media = existing ?? await payload.create({
      collection: 'media', data: { alt }, req,
      filePath: join(process.cwd(), 'public', 'catalog-media', filename),
    })
    images.set(name, media.id)
    return media.id
  }

  const sectionIDs = new Map<string, number>()
  for (const [index, section] of editorialSections.entries()) {
    const record = await payload.create({
      collection: 'catalog-sections',
      data: {
        slug: section.value,
        title: section.title,
        description: section.description,
        intro: section.atmosphere,
        cover: await image(section.image, 'Визуализация · ' + section.title),
        detail: 'detail' in section ? await image(section.detail, 'Крупный план профиля ручки') : undefined,
        position: (index + 1) * 10,
      },
      req,
    })
    sectionIDs.set(section.value, record.id)
  }

  await db.run(sql`
    UPDATE catalog SET
      kind = CASE WHEN category IN ('service', 'work') THEN category ELSE 'product' END,
      section_id = (SELECT id FROM catalog_sections WHERE slug = catalog.category)
  `)
  await db.run(sql`
    UPDATE _catalog_v SET
      version_kind = CASE WHEN version_category IN ('service', 'work') THEN version_category ELSE 'product' END,
      version_section_id = (SELECT id FROM catalog_sections WHERE slug = _catalog_v.version_category)
  `)

  await db.run(sql`
    INSERT INTO price_groups (title, position)
    SELECT title, COALESCE(MIN(position), 100)
    FROM (
      SELECT COALESCE(NULLIF(TRIM("group"), ''), 'Другие позиции') AS title, position
      FROM prices
      UNION ALL
      SELECT COALESCE(NULLIF(TRIM(version_group), ''), 'Другие позиции'), NULL
      FROM _prices_v
    )
    GROUP BY title
    ORDER BY MIN(position), title
  `)
  await db.run(sql`
    UPDATE prices SET price_group_id = (
      SELECT id FROM price_groups WHERE title = COALESCE(NULLIF(TRIM(prices."group"), ''), 'Другие позиции')
    )
  `)
  await db.run(sql`
    UPDATE _prices_v SET version_price_group_id = (
      SELECT id FROM price_groups WHERE title = COALESCE(NULLIF(TRIM(_prices_v.version_group), ''), 'Другие позиции')
    )
  `)

  await payload.updateGlobal({
    slug: 'site-settings', req,
    data: {
      phone: '8 (8212) 569-884',
      email: 'tsentrtsveta@yandex.ru',
      address: 'Сыктывкар, ул. Гаражная, 9/5',
      schedule: 'Пн–пт, 08:00–17:00',
      socialUrl: 'https://vk.com/centrcveta',
      delivery: 'Доставка по Сыктывкару бесплатная.',
      warranty: 'Гарантия на фасады — 4 года.',
    },
  })

  const { docs: items } = await payload.find({
    collection: 'catalog', depth: 0, pagination: false, draft: false, req,
    where: { slug: { in: ['enamel', 'pvc', 'premier', 'volna-1'] } },
  })
  const itemIDs = new Map(items.map(({ slug, id }) => [slug, id]))
  const quickLinks: NonNullable<Homepage['quickLinks']> = [
    { type: 'catalog', label: 'Производство фасадов' },
  ]
  function addItemLink(slug: string, label: string) {
    const value = itemIDs.get(slug)
    if (value !== undefined) quickLinks.push({ type: 'content', target: { relationTo: 'catalog', value }, label })
  }
  function addSectionLink(slug: string, label: string) {
    const value = sectionIDs.get(slug)
    if (value !== undefined) quickLinks.push({ type: 'content', target: { relationTo: 'catalog-sections', value }, label })
  }
  addItemLink('enamel', 'Покраска фасадов')
  addSectionLink('milled', 'Фасады с фрезеровкой')
  addSectionLink('radius', 'Радиусные фасады')
  addSectionLink('handles', 'Фасады с интегрированной ручкой')
  addSectionLink('straight', 'Прямые фасады')
  addItemLink('pvc', 'Плёнка ПВХ')
  addSectionLink('worktops', 'Столешницы')
  quickLinks.push({ type: 'prices', label: 'Все цены и услуги' })

  const premier = itemIDs.get('premier')
  const wave = itemIDs.get('volna-1')
  const enamel = itemIDs.get('enamel')
  const pvc = itemIDs.get('pvc')
  const handles = await image('handles', 'Визуализация фасадов с интегрированными ручками')
  const hero = await image('hero', 'Визуализация кухни с рамочными фасадами')

  await payload.updateGlobal({
    slug: 'homepage', req,
    data: {
      hero: {
        title: 'Мебельные фасады\nи не только',
        description: 'Обновите кухню с фасадами по вашим размерам.',
        left: handles,
        top: hero,
        side: await image('wave', 'Визуализация фасада «Волна 1»'),
      },
      quickLinks,
      milling: {
        title: 'Фасады с фрезеровкой',
        description: 'Выберите рисунок фрезеровки, цвет и покрытие. Изготовим фасады по размерам вашей кухни.',
        section: sectionIDs.get('milled'),
        linkLabel: 'Посмотреть варианты фрезеровки',
        cover: hero,
        models: [
          ...(premier === undefined ? [] : [{ item: premier, label: '«Премьер»', image: await image('milled', 'Визуализация фрезеровки «Премьер»') }]),
          ...(wave === undefined ? [] : [{ item: wave, label: '«Волна 1»', image: await image('wave', 'Визуализация фасада «Волна 1»') }]),
        ],
      },
      handles: {
        title: 'Фасады с интегрированными\nручками',
        description: 'Ручка встроена в фасад. Можно выбрать её форму и расположение, чтобы подобрать удобный захват.',
        section: sectionIDs.get('handles'),
        linkLabel: 'Посмотреть варианты ручек',
        cover: handles,
        detail: await image('handles-detail', 'Крупный план профиля ручки'),
      },
      radius: {
        title: 'Радиусные фасады',
        description: 'Изготавливаем наружные и внутренние радиусные фасады. Форму и размеры согласуем по проекту.',
        section: sectionIDs.get('radius'),
        linkLabel: 'Подробнее о радиусных фасадах',
        cover: await image('radius', 'Визуализация кухни с радиусными фасадами'),
      },
      services: {
        title: 'Покрытия и услуги',
        linkLabel: 'Посмотреть все услуги',
        items: [
          ...(enamel === undefined ? [] : [{ item: enamel, image: await image('milled', 'Визуализация фасадов, окрашенных эмалью') }]),
          ...(pvc === undefined ? [] : [{ item: pvc, image: await image('straight', 'Визуализация кухни с прямыми фасадами') }]),
        ],
      },
      benefits: [
        { title: 'Собственное производство', description: 'Изготавливаем фасады в Сыктывкаре по размерам заказа.' },
        { title: 'Подбор цвета', description: 'Подбираем эмаль по каталогам RAL, NCS, Wood Color и Color System.' },
      ],
      contactsImage: await image('straight', 'Визуализация кухни с прямыми фасадами'),
    },
  })
}
