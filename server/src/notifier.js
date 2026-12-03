import { leadMessage } from './texts.js'

/**
 * Доставляет заявки во все чаты менеджеров. Недоставленные остаются в очереди
 * и отправляются повторно; чаты, куда заявка уже ушла, повторно не получают её.
 */
export function createNotifier({ telegram, chatIds, store, log = console, retryMs = 60_000 }) {
  let timer = null
  let flushing = null

  async function deliver(lead) {
    if (!telegram || !chatIds.length) return false
    const done = new Set(lead.deliveredTo || [])
    const text = leadMessage(lead)
    for (const chatId of chatIds) {
      if (done.has(chatId)) continue
      try {
        await telegram.sendMessage(chatId, text)
        done.add(chatId)
      } catch (err) {
        log.error(`[notifier] заявка ${lead.id}: чат ${chatId} — ${err.message}`)
      }
    }
    if (chatIds.every((id) => done.has(id))) {
      await store.markDelivered(lead.id)
      return true
    }
    await store.updatePending(lead.id, { deliveredTo: [...done] })
    return false
  }

  async function flush() {
    if (flushing) return flushing
    flushing = (async () => {
      for (const lead of store.pendingLeads()) await deliver(lead)
    })().finally(() => { flushing = null })
    return flushing
  }

  return {
    deliver,
    flush,
    start() {
      timer = setInterval(() => flush().catch((e) => log.error('[notifier]', e.message)), retryMs)
      timer.unref?.()
      return flush()
    },
    stop() { clearInterval(timer) },
  }
}
