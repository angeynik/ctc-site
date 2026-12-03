# ctc-site — сайт СООО «СТС-КЛИМАТ»

| Папка | Что внутри |
|-------|------------|
| `web/` | Лендинг на Vue 3 + Vite. При сборке пререндерится в статический HTML (vite-ssg) — контент виден поисковикам. |
| `server/` | Node.js-сервис без зависимостей: принимает заявки с сайта (`POST /api/lead`), сохраняет их и пересылает в Telegram. Там же бот: приветствие по `/start`. |
| `deploy/` | Примеры unit-файла systemd и конфигурации nginx. |
| `docs/` | Ревью макета v18 и прежнего кода. |

Требуется Node.js 22+ (в CI — 24).

## Быстрый старт из корня

```bash
npm install          # ставит зависимости web/
npm run serve        # сайт: http://localhost:5173 (то же — npm run dev)
npm run server:dev   # сервер заявок (нужен server/.env), во втором терминале
npm test             # тесты web и server
npm run build        # → web/dist
```

## web

```bash
cd web
npm ci
npm run dev       # http://localhost:5173, /api проксируется на 127.0.0.1:3010
npm test          # vitest
npm run lint
npm run build     # → web/dist (статический сайт)
```

Тексты и контакты лежат в `web/src/data/` (`company.js`, `services.js`, `content.js`), иллюстрации — в `illustrations.js`.
Параметры сборки — `web/.env`: `VITE_SITE_URL` (canonical/og:url) и `VITE_API_URL`
(адрес сервера заявок; пусто — тот же домен).
`robots.txt` и `sitemap.xml` создаются при сборке из `VITE_SITE_URL` (см. `web/vite.config.js`).

## server

```bash
cd server
cp .env.example .env   # заполнить TELEGRAM_BOT_TOKEN и TELEGRAM_MANAGER_CHAT_IDS
npm start
npm test               # node --test
```

Бот получает сообщения одним из двух способов (`TELEGRAM_MODE`):
- `webhook` — Telegram сам присылает сообщения на `https://<сайт>/api/telegram/webhook`. Подходит для хостинга, где
  Node-процесс запускается по запросу и засыпает при простое (виртуальный хостинг hoster.by);
- `polling` — сервер сам опрашивает Telegram; нужен постоянно работающий процесс (VPS + systemd).

### Настройка бота
1. Токен бота от @BotFather — в `TELEGRAM_BOT_TOKEN`.
2. `TELEGRAM_WEBHOOK_SECRET` — случайная строка (`openssl rand -hex 32`).
3. Запустить приложение, добавить бота в группу менеджеров и отправить в группе `/chatid`;
   полученный id (вида `-100…`) — в `TELEGRAM_MANAGER_CHAT_IDS`, перезапустить.
4. Проверка: `GET /api/health` → `"telegram": true`; написать боту `/start`; отправить тестовую заявку с сайта.

## Развёртывание на hoster.by (виртуальный хостинг с Node.js)

Сайт и сервер заявок живут на одном домене: статика — в корне сайта, Node-приложение подключено по адресу `/api`.

1. **Сайт.** Локально: `cd web && npm ci && npm run build`. Содержимое `web/dist/` загрузить в корень сайта
   (обычно `public_html/`). `VITE_API_URL` оставить пустым — форма шлёт заявки на `/api/lead` того же домена.
2. **Сервер.** Загрузить папку `server/` вне корня сайта (например, `~/ctc-server/`). Зависимостей нет,
   `npm install` не нужен.
3. В панели хостинга создать Node.js-приложение:
   - версия Node.js — 22 или новее;
   - каталог приложения — `~/ctc-server`;
   - URL приложения — `ваш-домен/api`;
   - стартовый файл — `app.cjs`.
4. Создать `~/ctc-server/.env` по образцу `.env.example`: `TELEGRAM_MODE=webhook`, `TRUST_PROXY=1`,
   `TELEGRAM_WEBHOOK_URL=https://ваш-домен/api/telegram/webhook`, токен, секрет, id чата.
   Переменные можно задать и в панели — они важнее значений из `.env`.
5. Перезапустить приложение в панели. При старте оно само регистрирует webhook в Telegram.
6. Проверить `https://ваш-домен/api/health` и `/start` у бота.

Заявки хранятся в `~/ctc-server/data/` (`leads.jsonl` — архив). Если Telegram был недоступен, заявка остаётся в
`pending.json` и досылается при следующем обращении к приложению или по таймеру, пока процесс работает.

Если в панели нет раздела для Node.js или URL `/api` не настраивается — уточнить в поддержке hoster.by
«как запустить Node.js-приложение (Phusion Passenger) по пути /api».

## Развёртывание на VPS

`deploy/ctc-leads.service` (systemd, `TELEGRAM_MODE=polling`) и `deploy/nginx.conf.example`.

### Что происходит с заявкой
1. Проверка полей, лимит заявок с одного IP, отсев ботов (скрытое поле, слишком быстрое заполнение).
2. Запись в `data/leads.jsonl` (архив) и в очередь `data/pending.json`.
3. Отправка во все чаты менеджеров. Если Telegram недоступен — повтор раз в минуту; заявка не теряется.
