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

GitHub Actions собирает проект. Деплой запускается вручную из ветки по умолчанию через **Build and deploy → Run workflow → Развернуть на Beget**.

- GitHub Secrets из `eva-komi` — `SERVER_USER`, `SERVER_IP`, `PASSWORD`. При использовании того же аккаунта можно задать те же значения в новом репозитории.
- GitHub Variables — `SERVER_PATH` (абсолютный путь к отдельной папке нового сайта), `SERVER_NODE_BIN` (абсолютный путь к папке с `node` и `npm`), `SSH_KNOWN_HOSTS` (строка known_hosts для сервера, сверенная с доверенным отпечатком).
- Убедитесь через SSH, что Node.js из `SERVER_NODE_BIN` соответствует `.nvmrc` и доступен Passenger.
- Создайте `$SERVER_PATH/shared/.env.production.local` с правами `600`. Задайте случайный `PAYLOAD_SECRET` и абсолютный `DATA_DIR` внутри `$SERVER_PATH/shared`. Храните `shared` вне публичного каталога. Включите базу и медиа в резервные копии.
- Укажите в `.htaccess` тестового поддомена `PassengerAppRoot` с путём `$SERVER_PATH/current`, `PassengerNodejs` с путём к выбранному бинарнику `node`, `PassengerAppType node`, `PassengerStartupFile server.js` и `PassengerAppEnv production`. Подставьте абсолютные пути в директивы.
- Первый деплой создаст ссылку `current` после установки зависимостей и миграций. Откройте `/admin` и создайте первую учётную запись сразу после запуска. Проверьте, что опубликованная новость видна в списке и на своей странице, черновик скрыт, а после повторного деплоя запись и обложка сохранились.

Перед миграциями на рабочем сайте делайте резервную копию. Старые каталоги в `releases/` остаются на сервере. После проверки можно удалить неиспользуемые сборки. Откат к предыдущей сборке требует совместимой схемы базы.
