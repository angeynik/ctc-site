import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp } from '../src/app.js'
import { createStore } from '../src/store.js'
import { createNotifier } from '../src/notifier.js'
import { createRateLimiter } from '../src/rateLimit.js'
import { loadConfig } from '../src/config.js'

let server, base, dir, sent, rateLimiter
const silent = { info() {}, error() {} }

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'ctc-test-'))
  const config = loadConfig({ CORS_ORIGINS: 'https://ctc-klimat.by', RATE_LIMIT_MAX: '3', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_MANAGER_CHAT_IDS: '42' })
  const store = await createStore(dir)
  sent = []
  const telegram = { sendMessage: async (chatId, text) => { sent.push({ chatId, text }) } }
  const notifier = createNotifier({ telegram, chatIds: config.telegram.managerChatIds, store, log: silent })
  rateLimiter = createRateLimiter(config.rateLimit)
  server = createApp({ config, store, notifier, rateLimiter, log: silent })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${server.address().port}`
})
after(async () => {
  rateLimiter.stop()
  await new Promise((r) => server.close(r))
  await rm(dir, { recursive: true, force: true })
})

const post = (body, headers = {}) => fetch(`${base}/api/lead`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: 'https://ctc-klimat.by', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
})
const lead = { name: 'Иван', phone: '+375291234567', email: 'ivan@mail.by', message: 'Тест', topic: 'Пусконаладка', consent: true, website: '', elapsedMs: 8000 }

test('заявка сохраняется в архив и уходит в Telegram', async () => {
  const res = await post(lead)
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('access-control-allow-origin'), 'https://ctc-klimat.by')
  const data = await res.json()
  assert.equal(data.ok, true)
  assert.ok(data.id)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].chatId, '42')
  assert.match(sent[0].text, /Иван/)
  const archive = (await readFile(join(dir, 'leads.jsonl'), 'utf8')).trim().split('\n').map(JSON.parse)
  assert.equal(archive.at(-1).id, data.id)
  assert.deepEqual(JSON.parse(await readFile(join(dir, 'pending.json'), 'utf8')), [])
})

test('спам получает 200, но не сохраняется и не пересылается', async () => {
  const before = sent.length
  const res = await post({ ...lead, website: 'x' })
  assert.equal(res.status, 200)
  assert.equal((await res.json()).id, undefined)
  assert.equal(sent.length, before)
})

test('422 валидация, 429 лимит, 405 метод, 404, health', async () => {
  assert.equal((await post({ ...lead, consent: false })).status, 422)
  // лимит 3 запроса на IP исчерпан — дальнейшие проверки без лимита идут через другие эндпоинты
  assert.equal((await post({ ...lead })).status, 429)
  assert.equal((await fetch(`${base}/api/lead`)).status, 405)
  assert.equal((await fetch(`${base}/nope`)).status, 404)
  const h = await (await fetch(`${base}/api/health`)).json()
  assert.deepEqual(h, { ok: true, telegram: true, pending: 0 })
})

test('CORS: чужой origin не получает разрешения; preflight отвечает 204', async () => {
  const pre = await fetch(`${base}/api/lead`, { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } })
  assert.equal(pre.status, 204)
  assert.equal(pre.headers.get('access-control-allow-origin'), null)
})
