<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


## Правила проекта

Перед изменениями прочитайте [инструкции для агентов](docs/agents.md). Для архитектурных и инфраструктурных задач используйте [ADR о стеке](docs/adr/0001-nextjs-payload-sqlite.md) и [ADR о деплое](docs/adr/0002-beget-deploy-and-migrations.md).

- Сохраняйте разграничение опубликованных записей и черновиков в публичных маршрутах.
- При изменении схемы Payload добавляйте отдельную миграцию и проверяйте её на копии базы. В итогах работы укажите, нужна ли миграция.
- Учитывайте, что пуш в ветку по умолчанию запускает деплой и может применить ожидающие миграции к рабочей базе.
