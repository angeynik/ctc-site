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

## Развёртывание на hoster.by (ispmanager, Node.js)

Панель — ispmanager. Node.js включается для всего сайта: «Сайты → ctc-klimat.by → Параметры запуска (Node.js)».
Приложение запускается через pm2 из папки сайта `/var/www/<пользователь>/data/www/ctc-klimat.by`.
Слушать оно должно то, что передаёт панель: `SOCKET` (unix-сокет) или `PORT` + `INSTANCE_HOST` — сервер
поддерживает оба варианта, значения панели важнее `.env`.

Структура на хостинге:
```
/var/www/<пользователь>/data/
├── www/ctc-klimat.by/   ← содержимое web/dist (сайт)
└── ctc-server/          ← server/app.cjs, server/package.json, server/src/, .env  (НЕ внутри www!)
    └── data/            ← заявки, создаётся автоматически
```
`ctc-server/` нельзя класть в папку сайта: nginx может отдать `.env` (токен бота) и `data/leads.jsonl` (заявки)
по прямой ссылке. Раздача статики самим приложением такие файлы не отдаёт, но nginx от этого не защищён.

1. **Сайт:** `npm run build`, содержимое `web/dist/` — в `www/ctc-klimat.by/`.
2. **Сервер:** `server/app.cjs`, `server/package.json`, `server/src/` — в `ctc-server/`. Зависимостей нет.
3. **`ctc-server/.env`** по образцу `.env.example`: `TELEGRAM_MODE=webhook`, `TRUST_PROXY=1`,
   `STATIC_DIR=/var/www/<пользователь>/data/www/ctc-klimat.by`, токен, секрет webhook, id чата менеджеров.
   `HOST` и `PORT` можно не указывать — их задаёт панель.
4. **Параметры запуска (Node.js):** «Указать команду вручную» →
   `node ../../ctc-server/app.cjs` — удобнее записать в `www/ctc-klimat.by/package.json` как
   `"start": "node ../../ctc-server/app.cjs"` и выбрать `start` из списка. Переменные окружения в панели не нужны.
   «Сохранить и перезапустить». Если pm2 запомнил старую команду: `/usr/lib/ispnodejs/bin/pm2 delete ctc-klimat.by`
   и снова «Сохранить и перезапустить».
   Права на сокет сервер выставляет сам (`660`, переменная `SOCKET_MODE`) — иначе nginx отвечает 502.
5. Проверить `https://ctc-klimat.by/` и `https://ctc-klimat.by/api/health` (JSON).
   Логи: в панели (журналы проекта) или `~/.pm2/logs/ctc-klimat.by-out.log` / `-error.log`.

Заявки хранятся в `ctc-server/data/` (`leads.jsonl` — архив). Если Telegram был недоступен, заявка остаётся в
`pending.json` и досылается при следующем обращении к приложению.

## Развёртывание на VPS

`deploy/ctc-leads.service` (systemd, `TELEGRAM_MODE=polling`) и `deploy/nginx.conf.example`.

### Что происходит с заявкой
1. Проверка полей, лимит заявок с одного IP, отсев ботов (скрытое поле, слишком быстрое заполнение).
2. Запись в `data/leads.jsonl` (архив) и в очередь `data/pending.json`.
3. Отправка во все чаты менеджеров. Если Telegram недоступен — повтор раз в минуту; заявка не теряется.
