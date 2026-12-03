// Минимальный клиент Telegram Bot API на fetch.
export class TelegramError extends Error {
  constructor(method, status, description) {
    super(`Telegram ${method}: ${status} ${description}`)
    this.status = status
  }
}

export function createTelegram(token, { fetchImpl = fetch, apiBase = 'https://api.telegram.org' } = {}) {
  async function call(method, params = {}, { timeoutMs = 10_000, signal } = {}) {
    const timeout = AbortSignal.timeout(timeoutMs)
    const res = await fetchImpl(`${apiBase}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    const data = await res.json().catch(() => ({}))
    if (!data.ok) throw new TelegramError(method, res.status, data.description || 'no description')
    return data.result
  }

  return {
    call,
    sendMessage: (chatId, text, extra = {}) =>
      call('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...extra }),
    getUpdates: (offset, timeoutSec, signal) =>
      call('getUpdates', { offset, timeout: timeoutSec, allowed_updates: ['message'] }, { timeoutMs: (timeoutSec + 10) * 1000, signal }),
  }
}
