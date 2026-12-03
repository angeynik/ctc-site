import { greeting, greetingKeyboard, fallbackReply } from './texts.js'

/**
 * Обработка входящих сообщений боту.
 * /start — приветствие и краткое представление компании; /chatid — id чата (для настройки);
 * прочий текст в личном чате — короткая подсказка. В группах бот молчит.
 */
export function createBotHandler({ telegram, siteUrl }) {
  return async function handleUpdate(update) {
    const msg = update.message
    if (!msg || !msg.chat || typeof msg.text !== 'string') return
    const chatId = msg.chat.id
    const isPrivate = msg.chat.type === 'private'
    const command = msg.text.trim().split(/\s+/)[0].toLowerCase().replace(/@\w+$/, '')

    if (command === '/start' && isPrivate) {
      await telegram.sendMessage(chatId, greeting(msg.from?.first_name), { reply_markup: greetingKeyboard(siteUrl) })
    } else if (command === '/chatid') {
      await telegram.sendMessage(chatId, `ID этого чата: <code>${chatId}</code>`)
    } else if (isPrivate) {
      await telegram.sendMessage(chatId, fallbackReply(), { reply_markup: greetingKeyboard(siteUrl) })
    }
  }
}

/** Long polling: сервер сам забирает обновления, входящий доступ из интернета не нужен. */
export function startPolling({ telegram, store, handleUpdate, log = console, timeoutSec = 30 }) {
  const controller = new AbortController()
  let stopped = false

  const loop = (async () => {
    // Если раньше был настроен webhook, getUpdates вернёт 409 — снимаем его.
    await telegram.call('deleteWebhook', {}).catch((e) => log.error('[bot] deleteWebhook:', e.message))
    await telegram.call('setMyCommands', { commands: [{ command: 'start', description: 'О компании и контакты' }] })
      .catch((e) => log.error('[bot] setMyCommands:', e.message))

    let offset = await store.getBotOffset()
    let backoff = 1000
    while (!stopped) {
      try {
        const updates = await telegram.getUpdates(offset, timeoutSec, controller.signal)
        backoff = 1000
        for (const update of updates) {
          offset = update.update_id + 1
          try { await handleUpdate(update) } catch (e) { log.error('[bot] обработка сообщения:', e.message) }
        }
        if (updates.length) await store.setBotOffset(offset)
      } catch (e) {
        if (stopped) break
        log.error(`[bot] getUpdates: ${e.message}; повтор через ${backoff / 1000} с`)
        await new Promise((r) => setTimeout(r, backoff))
        backoff = Math.min(backoff * 2, 60_000)
      }
    }
  })()

  return {
    done: loop,
    stop() { stopped = true; controller.abort() },
  }
}
