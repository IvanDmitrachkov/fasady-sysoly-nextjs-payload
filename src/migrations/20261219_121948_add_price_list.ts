import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`prices\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`group\` text,
  	\`title\` text,
  	\`price\` text,
  	\`lead_time\` text,
  	\`notes\` text,
  	\`position\` numeric DEFAULT 100,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft'
  );
  `)
  await db.run(sql`CREATE INDEX \`prices_updated_at_idx\` ON \`prices\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`prices_created_at_idx\` ON \`prices\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`prices__status_idx\` ON \`prices\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_prices_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_group\` text,
  	\`version_title\` text,
  	\`version_price\` text,
  	\`version_lead_time\` text,
  	\`version_notes\` text,
  	\`version_position\` numeric DEFAULT 100,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`prices\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_prices_v_parent_idx\` ON \`_prices_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_prices_v_version_version_updated_at_idx\` ON \`_prices_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_prices_v_version_version_created_at_idx\` ON \`_prices_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_prices_v_version_version__status_idx\` ON \`_prices_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_prices_v_created_at_idx\` ON \`_prices_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_prices_v_updated_at_idx\` ON \`_prices_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_prices_v_latest_idx\` ON \`_prices_v\` (\`latest\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`prices_id\` integer REFERENCES prices(id) ON DELETE CASCADE;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_prices_id_idx\` ON \`payload_locked_documents_rels\` (\`prices_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DELETE FROM \`payload_locked_documents_rels\` WHERE \`prices_id\` IS NOT NULL;`)
  await db.run(sql`DROP INDEX \`payload_locked_documents_rels_prices_id_idx\`;`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` DROP COLUMN \`prices_id\`;`)
  await db.run(sql`DROP TABLE \`_prices_v\`;`)
  await db.run(sql`DROP TABLE \`prices\`;`)
}
