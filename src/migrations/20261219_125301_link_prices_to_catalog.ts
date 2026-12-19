import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`prices\` ADD \`item_id\` integer REFERENCES catalog(id);`)
  await db.run(sql`CREATE INDEX \`prices_item_idx\` ON \`prices\` (\`item_id\`);`)
  await db.run(sql`ALTER TABLE \`_prices_v\` ADD \`version_item_id\` integer REFERENCES catalog(id);`)
  await db.run(sql`CREATE INDEX \`_prices_v_version_version_item_idx\` ON \`_prices_v\` (\`version_item_id\`);`)
  // The old seed used one cover for every position. Reuse matching uploads
  // where available and clear the placeholder where no match exists.
  await db.run(sql`
    UPDATE catalog
    SET cover_id = (
      SELECT media.id FROM media
      WHERE media.filename = catalog.slug || '.webp'
      ORDER BY media.id LIMIT 1
    )
    WHERE cover_id IN (SELECT id FROM media WHERE filename = 'demo-kitchen.webp')
  `)
  await db.run(sql`
    UPDATE _catalog_v
    SET version_cover_id = (
      SELECT media.id FROM media
      WHERE media.filename = _catalog_v.version_slug || '.webp'
      ORDER BY media.id LIMIT 1
    )
    WHERE latest = 1
      AND version_cover_id IN (SELECT id FROM media WHERE filename = 'demo-kitchen.webp')
  `)

}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`_prices_v_version_version_item_idx\`;`)
  await db.run(sql`ALTER TABLE \`_prices_v\` DROP COLUMN \`version_item_id\`;`)
  await db.run(sql`DROP INDEX \`prices_item_idx\`;`)
  await db.run(sql`ALTER TABLE \`prices\` DROP COLUMN \`item_id\`;`)
}
