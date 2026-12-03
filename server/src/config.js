function list(value) {
  return String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean)
}
function int(value, fallback) {
  const n = Number.parseInt(value, 10)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

export function loadConfig(env = process.env) {
  return {
    host: env.HOST || '127.0.0.1',
    port: int(env.PORT, 3010),
    trustProxy: env.TRUST_PROXY === '1',
    corsOrigins: list(env.CORS_ORIGINS),
    telegram: {
      token: env.TELEGRAM_BOT_TOKEN || '',
      managerChatIds: list(env.TELEGRAM_MANAGER_CHAT_IDS),
      polling: env.TELEGRAM_POLLING !== '0',
      apiBase: (env.TELEGRAM_API_BASE || 'https://api.telegram.org').replace(/\/$/, ''),
    },
    siteUrl: (env.SITE_URL || 'https://ctc-klimat.by').replace(/\/$/, ''),
    dataDir: env.DATA_DIR || './data',
    rateLimit: {
      max: int(env.RATE_LIMIT_MAX, 5),
      windowMs: int(env.RATE_LIMIT_WINDOW_MIN, 10) * 60_000,
    },
    // Заявки, отправленные быстрее этого времени после загрузки страницы, считаем ботами.
    minFillMs: 2500,
  }
}
