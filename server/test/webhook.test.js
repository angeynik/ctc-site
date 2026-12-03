import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp, normalizePath } from '../src/app.js'
import { createStore } from '../src/store.js'
import { createNotifier } from '../src/notifier.js'
import { createRateLimiter } from '../src/rateLimit.js'
import { loadConfig } from '../src/config.js'

const silent = { info() {}, error() {} }

test('normalizePath: приложение может быть подключено по любому префиксу', () => {
  assert.equal(normalizePath('/api/lead'), '/api/lead')
  assert.equal(normalizePath('/lead'), '/api/lead')
  assert.equal(normalizePath('/app/api/lead/'), '/api/lead')
  assert.equal(normalizePath('/telegram/webhook'), '/api/telegram/webhook')
})

test('webhook: без секрета 403, с секретом — 200 и обработка обновления', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ctc-test-'))
  const config = loadConfig({ TELEGRAM_MODE: 'webhook', TELEGRAM_WEBHOOK_SECRET: 's3cret' })
  const store = await createStore(dir)
  const notifier = createNotifier({ telegram: null, chatIds: [], store, log: silent })
  const rateLimiter = createRateLimiter(config.rateLimit)
  const updates = []
  const handleUpdate = async (u) => { updates.push(u) }
  const server = createApp({ config, store, notifier, rateLimiter, handleUpdate, log: silent })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${server.address().port}/telegram/webhook`
  const update = { update_id: 1, message: { chat: { id: 5, type: 'private' }, text: '/start' } }
  try {
    const bad = await fetch(url, { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': 'wrong' }, body: JSON.stringify(update) })
    assert.equal(bad.status, 403)
    const ok = await fetch(url, { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': 's3cret' }, body: JSON.stringify(update) })
    assert.equal(ok.status, 200)
    await new Promise((r) => setImmediate(r))
    assert.deepEqual(updates, [update])
  } finally {
    rateLimiter.stop()
    await new Promise((r) => server.close(r))
    await rm(dir, { recursive: true, force: true })
  }
})

test('webhook отключён, если секрет не задан', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ctc-test-'))
  const config = loadConfig({})
  const store = await createStore(dir)
  const notifier = createNotifier({ telegram: null, chatIds: [], store, log: silent })
  const rateLimiter = createRateLimiter(config.rateLimit)
  const server = createApp({ config, store, notifier, rateLimiter, handleUpdate: async () => {}, log: silent })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/telegram/webhook`, { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': '' }, body: '{}' })
    assert.equal(res.status, 403)
  } finally {
    rateLimiter.stop()
    await new Promise((r) => server.close(r))
    await rm(dir, { recursive: true, force: true })
  }
})
