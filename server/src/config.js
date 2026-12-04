function list(value) {
  return String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean)
}
function int(value, fallback) {
  const n = Number.parseInt(value, 10)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

export function loadConfig(env = process.env) {
  return {
    // ispmanager передаёт либо SOCKET (unix-сокет), либо PORT + INSTANCE_HOST — они важнее .env.
    socket: env.SOCKET || '',
    // Права на файл сокета (восьмеричные). 660 — владелец и группа веб-сервера.
    socketMode: Number.parseInt(env.SOCKET_MODE || '660', 8),
    host: env.INSTANCE_HOST || env.HOST || '127.0.0.1',
    port: int(env.PORT, 3010),
    trustProxy: env.TRUST_PROXY === '1',
    corsOrigins: list(env.CORS_ORIGINS),
    telegram: {
      token: env.TELEGRAM_BOT_TOKEN || '',
      managerChatIds: list(env.TELEGRAM_MANAGER_CHAT_IDS),
      // webhook — Telegram сам присылает сообщения (нужно для хостинга, где процесс засыпает);
      // polling — сервер опрашивает Telegram (нужен постоянно работающий процесс).
      mode: env.TELEGRAM_MODE === 'webhook' ? 'webhook' : env.TELEGRAM_MODE === 'off' ? 'off' : 'polling',
      webhookUrl: env.TELEGRAM_WEBHOOK_URL || '',
      webhookSecret: env.TELEGRAM_WEBHOOK_SECRET || '',
      apiBase: (env.TELEGRAM_API_BASE || 'https://api.telegram.org').replace(/\/$/, ''),
    },
    siteUrl: (env.SITE_URL || 'https://ctc-klimat.by').replace(/\/$/, ''),
    dataDir: env.DATA_DIR || './data',
    // Папка собранного сайта (web/dist). Задавать, если хостинг направляет в приложение все запросы домена.
    staticDir: env.STATIC_DIR || '',
    rateLimit: {
      max: int(env.RATE_LIMIT_MAX, 5),
      windowMs: int(env.RATE_LIMIT_WINDOW_MIN, 10) * 60_000,
    },
    // Заявки, отправленные быстрее этого времени после загрузки страницы, считаем ботами.
    minFillMs: 2500,
  }
}
