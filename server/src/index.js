import { chmodSync, existsSync, unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadConfig } from './config.js'
import { createStore } from './store.js'
import { createTelegram } from './telegram.js'
import { createNotifier } from './notifier.js'
import { createRateLimiter } from './rateLimit.js'
import { createBotHandler, startPolling } from './bot.js'
import { createApp } from './app.js'

// .env рядом с package.json. На хостинге приложение может стартовать без --env-file,
// поэтому читаем файл сами; уже заданные переменные окружения не перезаписываются.
const envFile = fileURLToPath(new URL('../.env', import.meta.url))
if (existsSync(envFile)) process.loadEnvFile(envFile)

const ts = () => new Date().toISOString()
const log = {
  info: (...a) => console.log(ts(), ...a),
  error: (...a) => console.error(ts(), ...a),
}

const config = loadConfig()
// Относительный DATA_DIR считаем от папки server/, а не от текущего каталога процесса.
const serverRoot = new URL('../', import.meta.url)
config.serverRoot = fileURLToPath(serverRoot)
config.dataDir = fileURLToPath(new URL(config.dataDir, serverRoot))
if (config.staticDir) config.staticDir = fileURLToPath(new URL(config.staticDir.replace(/\/?$/, '/'), serverRoot))
const store = await createStore(config.dataDir)
const telegram = config.telegram.token ? createTelegram(config.telegram.token, { apiBase: config.telegram.apiBase }) : null

if (!telegram) log.error('[config] TELEGRAM_BOT_TOKEN не задан — заявки только сохраняются в', config.dataDir)
else if (!config.telegram.managerChatIds.length) log.error('[config] TELEGRAM_MANAGER_CHAT_IDS пуст — заявки не пересылаются; узнайте id командой /chatid')

const notifier = createNotifier({ telegram, chatIds: config.telegram.managerChatIds, store, log })
const rateLimiter = createRateLimiter(config.rateLimit)
const handleUpdate = telegram ? createBotHandler({ telegram, siteUrl: config.siteUrl }) : null
const server = createApp({ config, store, notifier, rateLimiter, handleUpdate, log })

// На хостинге с Passenger аргументы listen() подменяются — приложение слушает сокет хостинга.
function onListening() {
  if (config.socket) {
    // Веб-сервер (nginx, группа хостинга) подключается к сокету — ему нужно право записи.
    // По умолчанию Node создаёт сокет с правами 755, и nginx отвечает 502.
    try { chmodSync(config.socket, config.socketMode) } catch (e) { log.error('[http] chmod сокета:', e.message) }
  }
  log.info(`[http] слушаю ${config.socket || `${config.host}:${config.port}`}`)
  if (config.staticDir) log.info('[http] раздаю сайт из', config.staticDir)
}
if (config.socket) {
  // После перезапуска старый файл сокета мешает listen() — удаляем его.
  if (existsSync(config.socket)) unlinkSync(config.socket)
  server.listen(config.socket, onListening)
} else {
  server.listen(config.port, config.host, onListening)
}
server.on('error', (e) => { log.error('[http]', e.message); process.exit(1) })
notifier.start().catch((e) => log.error('[notifier]', e.message))

let polling = null
if (telegram && config.telegram.mode === 'polling') {
  polling = startPolling({ telegram, store, handleUpdate, log })
  log.info('[bot] long polling запущен')
} else if (telegram && config.telegram.mode === 'webhook') {
  if (!config.telegram.webhookUrl || !config.telegram.webhookSecret) {
    log.error('[bot] для TELEGRAM_MODE=webhook нужны TELEGRAM_WEBHOOK_URL и TELEGRAM_WEBHOOK_SECRET')
  } else {
    telegram.call('setWebhook', {
      url: config.telegram.webhookUrl,
      secret_token: config.telegram.webhookSecret,
      allowed_updates: ['message'],
    })
      .then(() => telegram.call('setMyCommands', { commands: [{ command: 'start', description: 'О компании и контакты' }] }))
      .then(() => log.info('[bot] webhook установлен:', config.telegram.webhookUrl))
      .catch((e) => log.error('[bot] setWebhook:', e.message))
  }
}

function shutdown(signal) {
  log.info(`[app] ${signal}, остановка`)
  polling?.stop()
  notifier.stop()
  rateLimiter.stop()
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 5000).unref()
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
