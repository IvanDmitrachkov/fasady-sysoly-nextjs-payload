# Фасады Сысолы

Next.js, Payload CMS, Tailwind и SQLite. Список новостей находится на `/news`, админка на `/admin`.

## Локальный запуск

```sh
nvm use
npm ci
cp .env.example .env.local
```

Запишите результат `openssl rand -hex 32` в `PAYLOAD_SECRET` в `.env.local`, затем запустите `npm run dev`. По адресу [http://localhost:3000/admin](http://localhost:3000/admin) создайте первого пользователя. В разделе «Новости» можно опубликовать запись или сохранить её как черновик. База и медиа по умолчанию находятся в `data/`.

Чтобы проверить продакшен-режим на чистой базе, установите `DATA_DIR` в отдельную папку, затем запустите `NODE_ENV=production npm run payload migrate`, `npm run build` и `npm start`. При изменении схемы создавайте и сохраняйте миграцию командой `npm run payload migrate:create -- описание`.

## Документация

- [Инструкции для агентов](docs/agents.md)
- [ADR 0001. Next.js, Payload и SQLite](docs/adr/0001-nextjs-payload-sqlite.md)
- [ADR 0002. Деплой и миграции на Beget](docs/adr/0002-beget-deploy-and-migrations.md)
