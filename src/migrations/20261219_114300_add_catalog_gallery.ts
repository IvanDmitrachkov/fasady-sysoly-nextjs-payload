import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`catalog_gallery\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`image_id\` integer,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`catalog\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`catalog_gallery_order_idx\` ON \`catalog_gallery\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`catalog_gallery_parent_id_idx\` ON \`catalog_gallery\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`catalog_gallery_image_idx\` ON \`catalog_gallery\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`_catalog_v_version_gallery\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`image_id\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_catalog_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_gallery_order_idx\` ON \`_catalog_v_version_gallery\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_gallery_parent_id_idx\` ON \`_catalog_v_version_gallery\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_catalog_v_version_gallery_image_idx\` ON \`_catalog_v_version_gallery\` (\`image_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`catalog_gallery\`;`)
  await db.run(sql`DROP TABLE \`_catalog_v_version_gallery\`;`)
}
