import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`catalog\` ADD \`thumbnail_id\` integer REFERENCES media(id) ON DELETE SET NULL;`)
  await db.run(sql`CREATE INDEX \`catalog_thumbnail_idx\` ON \`catalog\` (\`thumbnail_id\`);`)
  await db.run(sql`ALTER TABLE \`_catalog_v\` ADD \`version_thumbnail_id\` integer REFERENCES media(id) ON DELETE SET NULL;`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_thumbnail_idx\` ON \`_catalog_v\` (\`version_thumbnail_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`_catalog_v_version_version_thumbnail_idx\`;`)
  await db.run(sql`ALTER TABLE \`_catalog_v\` DROP COLUMN \`version_thumbnail_id\`;`)
  await db.run(sql`DROP INDEX \`catalog_thumbnail_idx\`;`)
  await db.run(sql`ALTER TABLE \`catalog\` DROP COLUMN \`thumbnail_id\`;`)
}
