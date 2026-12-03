import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp } from '../src/app.js'
import { createStore } from '../src/store.js'
import { createNotifier } from '../src/notifier.js'
import { createRateLimiter } from '../src/rateLimit.js'
import { loadConfig } from '../src/config.js'

test('400 на битый JSON, 415 без JSON, 413 на большое тело', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ctc-test-'))
  const config = loadConfig({ RATE_LIMIT_MAX: '100' })
  const store = await createStore(dir)
  const notifier = createNotifier({ telegram: null, chatIds: [], store, log: { info() {}, error() {} } })
  const rateLimiter = createRateLimiter(config.rateLimit)
  const server = createApp({ config, store, notifier, rateLimiter, log: { info() {}, error() {} } })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${server.address().port}/api/lead`
  try {
    assert.equal((await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' })).status, 400)
    assert.equal((await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' })).status, 415)
    const big = JSON.stringify({ message: 'x'.repeat(20000) })
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: big }).catch((e) => e)
    assert.ok(res instanceof Error || res.status === 413)
  } finally {
    rateLimiter.stop()
    await new Promise((r) => server.close(r))
    await rm(dir, { recursive: true, force: true })
  }
})
