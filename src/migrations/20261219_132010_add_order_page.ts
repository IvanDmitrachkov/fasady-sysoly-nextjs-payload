import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`order_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`instructions\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  const instructions = convertMarkdownToLexical({
    editorConfig: await editorConfigFactory.default({ config: payload.config }),
    markdown: [
      '1. **Выберите модель.** Посмотрите [каталог изделий](/catalog) и укажите нужную ручку, фрезеровку и обработку торца.',
      '2. **Подготовьте размеры.** Укажите высоту, ширину, толщину и количество деталей. Можно приложить чертёж к письму.',
      '3. **Уточните покрытие.** Для эмали укажите цвет и финиш. Для плёнки ПВХ — выбранный декор. Стоимость и срок согласуем после расчёта.',
    ].join('\n'),
  })
  await payload.updateGlobal({ slug: 'order-page', data: { instructions }, req })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`order_page\`;`)
}
