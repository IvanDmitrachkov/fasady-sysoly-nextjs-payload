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

- В GitHub Secrets добавьте `SERVER_USER`, `SERVER_IP`, `SERVER_PATH` и `PASSWORD`. Задайте в `SERVER_PATH` абсолютный путь к `public_html` нового сайта. Workflow получает ключ сервера через `ssh-keyscan` перед подключением.
- В `public_html/.htaccess` укажите абсолютный `PassengerAppRoot` с путём к каталогу приложения (например, соседнему `website/`), абсолютный `PassengerNodejs` с путём к бинарнику `node`, `PassengerAppType node`, `PassengerStartupFile server.js` и `PassengerAppEnv production`. Workflow берёт пути к Node.js и каталогу деплоя из тех же директив. Рекомендованная версия Node.js — 22.24.0.
- Рядом с каталогом приложения создайте папку `shared` и файл `shared/.env.production.local` с правами `600`. Задайте случайный `PAYLOAD_SECRET` и абсолютный `DATA_DIR` внутри `shared`. Храните `shared` вне публичного каталога. Включите базу и медиа в резервные копии.
- После копирования сборки workflow устанавливает зависимости, применяет миграции и обновляет `website/tmp/restart.txt` для перезапуска Passenger. Откройте `/admin` и создайте первую учётную запись сразу после запуска. Проверьте, что опубликованная новость видна в списке и на своей странице, черновик скрыт, а после повторного деплоя запись и обложка сохранились.

Перед миграциями на рабочем сайте делайте резервную копию. Деплой обновляет файлы прямо в каталоге `PassengerAppRoot`. Откат к предыдущей сборке требует совместимой схемы базы и повторной загрузки этой сборки.
