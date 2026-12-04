import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRateLimiter } from '../src/rateLimit.js'
import { leadMessage, greeting, escapeHtml } from '../src/texts.js'
import { createNotifier } from '../src/notifier.js'
import { createBotHandler } from '../src/bot.js'

test('rate limiter: окно и сброс', () => {
  let t = 0
  const rl = createRateLimiter({ max: 2, windowMs: 1000, now: () => t })
  assert.equal(rl.take('a'), true)
  assert.equal(rl.take('a'), true)
  assert.equal(rl.take('a'), false)
  assert.equal(rl.take('b'), true)
  t = 1001
  assert.equal(rl.take('a'), true)
  rl.stop()
})

test('сообщение о заявке экранирует HTML', () => {
  const text = leadMessage({ id: 'abcdef1234', createdAt: '2026-12-03T09:00:00Z', name: '<b>Хак</b>', phone: '+375291234567', email: '', topic: 'A&B', message: '' })
  assert.match(text, /&lt;b&gt;Хак&lt;\/b&gt;/)
  assert.match(text, /A&amp;B/)
  assert.match(text, /#abcdef12/)
  assert.match(text, /12:00/) // Europe/Minsk = UTC+3
  assert.equal(escapeHtml('a<b>&'), 'a&lt;b&gt;&amp;')
})

test('сообщение о заявке без телефона показывает email', () => {
  const text = leadMessage({ id: 'abcdef1234', createdAt: '2026-12-04T09:00:00Z', name: 'Анна', phone: '', email: 'anna@mail.by', topic: '', message: '' })
  assert.doesNotMatch(text, /📞/)
  assert.match(text, /✉️ anna@mail\.by/)
})

test('приветствие обращается по имени и экранирует его', () => {
  assert.match(greeting('Аня'), /^Здравствуйте, Аня!/)
  assert.match(greeting('<x>'), /&lt;x&gt;/)
  assert.match(greeting(), /^Здравствуйте!/)
})

function memoryStore(leads) {
  let pending = leads.map((l) => ({ ...l }))
  return {
    pendingLeads: () => [...pending],
    markDelivered: async (id) => { pending = pending.filter((l) => l.id !== id) },
    updatePending: async (id, patch) => { pending = pending.map((l) => (l.id === id ? { ...l, ...patch } : l)) },
  }
}
const silent = { info() {}, error() {} }
const lead = { id: 'id-1', createdAt: new Date().toISOString(), name: 'Иван', phone: '+375291234567' }

test('notifier: при частичном сбое повторно шлёт только в недоставленные чаты', async () => {
  const sent = []
  let failB = true
  const telegram = {
    sendMessage: async (chatId) => {
      if (chatId === 'B' && failB) throw new Error('down')
      sent.push(chatId)
    },
  }
  const store = memoryStore([lead])
  const n = createNotifier({ telegram, chatIds: ['A', 'B'], store, log: silent })
  assert.equal(await n.deliver(store.pendingLeads()[0]), false)
  assert.deepEqual(store.pendingLeads()[0].deliveredTo, ['A'])
  failB = false
  await n.flush()
  assert.deepEqual(sent, ['A', 'B'])
  assert.equal(store.pendingLeads().length, 0)
})

test('notifier без Telegram оставляет заявку в очереди', async () => {
  const store = memoryStore([lead])
  const n = createNotifier({ telegram: null, chatIds: [], store, log: silent })
  assert.equal(await n.deliver(lead), false)
  assert.equal(store.pendingLeads().length, 1)
})

test('бот: /start в личке — приветствие с кнопками; в группе молчит; /chatid отвечает везде', async () => {
  const calls = []
  const telegram = { sendMessage: async (chatId, text, extra) => calls.push({ chatId, text, extra }) }
  const handle = createBotHandler({ telegram, siteUrl: 'https://ctc-klimat.by' })

  await handle({ message: { chat: { id: 1, type: 'private' }, from: { first_name: 'Олег' }, text: '/start' } })
  assert.match(calls[0].text, /Здравствуйте, Олег!/)
  assert.match(calls[0].text, /СТС-КЛИМАТ/)
  assert.equal(calls[0].extra.reply_markup.inline_keyboard[0][0].url, 'https://ctc-klimat.by/#form')

  await handle({ message: { chat: { id: -100, type: 'supergroup' }, text: 'привет всем' } })
  assert.equal(calls.length, 1)

  await handle({ message: { chat: { id: -100, type: 'supergroup' }, text: '/chatid@ctc_bot' } })
  assert.match(calls[1].text, /-100/)

  await handle({ message: { chat: { id: 1, type: 'private' }, text: 'сколько стоит?' } })
  assert.match(calls[2].text, /заявки с сайта/)
})
