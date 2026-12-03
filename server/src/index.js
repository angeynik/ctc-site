import { loadConfig } from './config.js'
import { createStore } from './store.js'
import { createTelegram } from './telegram.js'
import { createNotifier } from './notifier.js'
import { createRateLimiter } from './rateLimit.js'
import { createBotHandler, startPolling } from './bot.js'
import { createApp } from './app.js'

const ts = () => new Date().toISOString()
const log = {
  info: (...a) => console.log(ts(), ...a),
  error: (...a) => console.error(ts(), ...a),
}

const config = loadConfig()
const store = await createStore(config.dataDir)
const telegram = config.telegram.token ? createTelegram(config.telegram.token, { apiBase: config.telegram.apiBase }) : null

if (!telegram) log.error('[config] TELEGRAM_BOT_TOKEN не задан — заявки только сохраняются в', config.dataDir)
else if (!config.telegram.managerChatIds.length) log.error('[config] TELEGRAM_MANAGER_CHAT_IDS пуст — заявки не пересылаются; узнайте id командой /chatid')

const notifier = createNotifier({ telegram, chatIds: config.telegram.managerChatIds, store, log })
const rateLimiter = createRateLimiter(config.rateLimit)
const server = createApp({ config, store, notifier, rateLimiter, log })

server.listen(config.port, config.host, () => log.info(`[http] слушаю ${config.host}:${config.port}`))
notifier.start().catch((e) => log.error('[notifier]', e.message))

const polling = telegram && config.telegram.polling
  ? startPolling({ telegram, store, handleUpdate: createBotHandler({ telegram, siteUrl: config.siteUrl }), log })
  : null
if (polling) log.info('[bot] long polling запущен')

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
