import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`catalog_specs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`value\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`catalog_specs_order_idx\` ON \`catalog_specs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`catalog_specs_parent_id_idx\` ON \`catalog_specs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`catalog\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`slug\` text,
  	\`category\` text,
  	\`position\` numeric DEFAULT 100,
  	\`cover_id\` integer,
  	\`diagram_id\` integer,
  	\`description\` text,
  	\`price\` text,
  	\`lead_time\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`diagram_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`catalog_slug_idx\` ON \`catalog\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`catalog_cover_idx\` ON \`catalog\` (\`cover_id\`);`)
  await db.run(sql`CREATE INDEX \`catalog_diagram_idx\` ON \`catalog\` (\`diagram_id\`);`)
  await db.run(sql`CREATE INDEX \`catalog_updated_at_idx\` ON \`catalog\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`catalog_created_at_idx\` ON \`catalog\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`catalog__status_idx\` ON \`catalog\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`catalog_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`catalog_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`catalog_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`catalog_rels_order_idx\` ON \`catalog_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`catalog_rels_parent_idx\` ON \`catalog_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`catalog_rels_path_idx\` ON \`catalog_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`catalog_rels_catalog_id_idx\` ON \`catalog_rels\` (\`catalog_id\`);`)
  await db.run(sql`CREATE TABLE \`_catalog_v_version_specs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`value\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_catalog_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_specs_order_idx\` ON \`_catalog_v_version_specs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_specs_parent_id_idx\` ON \`_catalog_v_version_specs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_catalog_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_slug\` text,
  	\`version_category\` text,
  	\`version_position\` numeric DEFAULT 100,
  	\`version_cover_id\` integer,
  	\`version_diagram_id\` integer,
  	\`version_description\` text,
  	\`version_price\` text,
  	\`version_lead_time\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_diagram_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_catalog_v_parent_idx\` ON \`_catalog_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_slug_idx\` ON \`_catalog_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_cover_idx\` ON \`_catalog_v\` (\`version_cover_id\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_diagram_idx\` ON \`_catalog_v\` (\`version_diagram_id\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_updated_at_idx\` ON \`_catalog_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version_created_at_idx\` ON \`_catalog_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_version__status_idx\` ON \`_catalog_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_created_at_idx\` ON \`_catalog_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_updated_at_idx\` ON \`_catalog_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_latest_idx\` ON \`_catalog_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`_catalog_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`catalog_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_catalog_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`catalog_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_catalog_v_rels_order_idx\` ON \`_catalog_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_rels_parent_idx\` ON \`_catalog_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_rels_path_idx\` ON \`_catalog_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_rels_catalog_id_idx\` ON \`_catalog_v_rels\` (\`catalog_id\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`catalog_id\` integer REFERENCES catalog(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_catalog_id_idx\` ON \`payload_locked_documents_rels\` (\`catalog_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DELETE FROM \`payload_locked_documents_rels\` WHERE \`catalog_id\` IS NOT NULL;`)
  await db.run(sql`DROP INDEX \`payload_locked_documents_rels_catalog_id_idx\`;`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` DROP COLUMN \`catalog_id\`;`)
  await db.run(sql`DROP TABLE \`_catalog_v_rels\`;`)
  await db.run(sql`DROP TABLE \`_catalog_v_version_specs\`;`)
  await db.run(sql`DROP TABLE \`_catalog_v\`;`)
  await db.run(sql`DROP TABLE \`catalog_rels\`;`)
  await db.run(sql`DROP TABLE \`catalog_specs\`;`)
  await db.run(sql`DROP TABLE \`catalog\`;`)
}
