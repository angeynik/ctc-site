# ctc-site — сайт СООО «СТС-КЛИМАТ»

| Папка | Что внутри |
|-------|------------|
| `web/` | Лендинг на Vue 3 + Vite. При сборке пререндерится в статический HTML (vite-ssg) — контент виден поисковикам. |
| `server/` | Node.js-сервис без зависимостей: принимает заявки с сайта (`POST /api/lead`), сохраняет их и пересылает в Telegram. Там же бот: приветствие по `/start`. |
| `deploy/` | Примеры unit-файла systemd и конфигурации nginx. |
| `docs/` | Ревью макета v18 и прежнего кода. |

Требуется Node.js 22+ (в CI — 24).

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

## server

```bash
cd server
cp .env.example .env   # заполнить TELEGRAM_BOT_TOKEN и TELEGRAM_MANAGER_CHAT_IDS
npm start
npm test               # node --test
```

Бот работает через long polling: сервер сам обращается к Telegram, входящий доступ из интернета для бота не нужен.
Сайту нужен только доступ к `/api/lead` — через nginx на том же домене (см. `deploy/nginx.conf.example`)
или по отдельному адресу (тогда укажите его в `VITE_API_URL` и домен сайта — в `CORS_ORIGINS`).

### Настройка бота
1. Создать бота у @BotFather, токен — в `TELEGRAM_BOT_TOKEN`.
2. Добавить бота в группу менеджеров, отправить в группе `/chatid` — полученный id в `TELEGRAM_MANAGER_CHAT_IDS`.
3. Перезапустить сервис. Проверка: `GET /api/health` → `"telegram": true`.

### Что происходит с заявкой
1. Проверка полей, лимит заявок с одного IP, отсев ботов (скрытое поле, слишком быстрое заполнение).
2. Запись в `data/leads.jsonl` (архив) и в очередь `data/pending.json`.
3. Отправка во все чаты менеджеров. Если Telegram недоступен — повтор раз в минуту; заявка не теряется.
