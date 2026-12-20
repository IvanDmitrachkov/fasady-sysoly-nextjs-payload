import { sql, type MigrateUpArgs } from '@payloadcms/db-sqlite'

async function prependCovers(
  db: MigrateUpArgs['db'],
  { catalog, gallery, kind, cover, rowKey }: {
    catalog: string
    gallery: string
    kind: string
    cover: string
    rowKey: 'id' | '_uuid'
  },
) {
  const entries = sql.identifier(catalog)
  const photos = sql.identifier(gallery)
  const coverId = sql.identifier(cover)
  const kindField = sql.identifier(kind)

  await db.run(sql`
    DELETE FROM ${photos}
    WHERE id IN (
      SELECT id FROM (
        SELECT photo.id,
          row_number() OVER (PARTITION BY entry.id ORDER BY photo._order, photo.id) AS occurrence
        FROM ${entries} AS entry
        JOIN ${photos} AS photo
          ON photo._parent_id = entry.id AND photo.image_id = entry.${coverId}
        WHERE entry.${kindField} = 'product'
      )
      WHERE occurrence > 1
    )
  `)

  await db.run(sql`
    UPDATE ${photos} AS photo
    SET _order = (
      SELECT COALESCE(min(previous._order), 1) - 1
      FROM ${photos} AS previous
      WHERE previous._parent_id = photo._parent_id
    )
    WHERE EXISTS (
      SELECT 1 FROM ${entries} AS entry
      WHERE entry.id = photo._parent_id
        AND entry.${kindField} = 'product'
        AND entry.${coverId} = photo.image_id
    ) AND EXISTS (
      SELECT 1 FROM ${photos} AS previous
      WHERE previous._parent_id = photo._parent_id
        AND previous.image_id IS NOT photo.image_id
        AND previous._order <= photo._order
    )
  `)

  await db.run(sql`
    INSERT INTO ${photos} (_order, _parent_id, image_id, ${sql.identifier(rowKey)})
    SELECT (
      SELECT COALESCE(min(photo._order), 1) - 1
      FROM ${photos} AS photo WHERE photo._parent_id = entry.id
    ), entry.id, entry.${coverId}, lower(hex(randomblob(12)))
    FROM ${entries} AS entry
    WHERE entry.${kindField} = 'product' AND entry.${coverId} IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM ${photos} AS photo
        WHERE photo._parent_id = entry.id AND photo.image_id = entry.${coverId}
      )
  `)
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await prependCovers(db, {
    catalog: 'catalog', gallery: 'catalog_gallery', kind: 'kind', cover: 'cover_id', rowKey: 'id',
  })
  await prependCovers(db, {
    catalog: '_catalog_v', gallery: '_catalog_v_version_gallery',
    kind: 'version_kind', cover: 'version_cover_id', rowKey: '_uuid',
  })
}

export async function down(): Promise<void> {
  // The legacy cover is retained for the previous release. Rolling back must
  // preserve the gallery, including any photos reordered or added since up.
}
