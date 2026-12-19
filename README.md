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

## Тестовый деплой на Beget

GitHub Actions собирает проект и при пуше в ветку по умолчанию копирует сборку по SSH через rsync. Деплой также можно запустить вручную через **Build and deploy → Run workflow**, выбрав ветку по умолчанию.

- В GitHub Secrets добавьте `SERVER_USER`, `SERVER_IP`, `SERVER_PATH` и `PASSWORD`. Задайте в `SERVER_PATH` абсолютный путь к каталогу приложения из `PassengerAppRoot`. При схеме Beget с отдельным каталогом приложения это путь к `website/`.
- Workflow упаковывает сборку с production-зависимостями и копирует её прямо в `SERVER_PATH` и обновляет `tmp/restart.txt` внутри этого каталога. Настройки Passenger и серверные файлы окружения задаются на Beget.
- Для первого запуска в каталоге приложения нужен `.env.production.local` или ссылка на этот файл. Укажите в нём случайный `PAYLOAD_SECRET` и абсолютный `DATA_DIR` вне публичного каталога. Включите базу и медиа в резервные копии.
- После первой загрузки сборки и при изменении схемы выполните в каталоге приложения `NODE_ENV=production npm run payload migrate`, используя Node.js из конфигурации Passenger. Затем обновите `tmp/restart.txt`.
- Откройте `/admin` и создайте первую учётную запись. Проверьте публикацию новости с обложкой и сохранность записи после повторного деплоя.
