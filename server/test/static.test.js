import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp } from '../src/app.js'
import { createStore } from '../src/store.js'
import { createNotifier } from '../src/notifier.js'
import { createRateLimiter } from '../src/rateLimit.js'
import { loadConfig } from '../src/config.js'

const silent = { info() {}, error() {} }

test('STATIC_DIR: сайт и API в одном приложении', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ctc-static-'))
  const site = join(dir, 'site')
  await mkdir(join(site, 'assets'), { recursive: true })
  await writeFile(join(site, 'index.html'), '<!doctype html><title>CTC</title>')
  await writeFile(join(site, 'robots.txt'), 'User-agent: *')
  await writeFile(join(site, 'assets', 'app.js'), 'console.log(1)')
  await writeFile(join(dir, 'secret.txt'), 'nope')

  const config = loadConfig({ STATIC_DIR: site })
  const store = await createStore(join(dir, 'data'))
  const notifier = createNotifier({ telegram: null, chatIds: [], store, log: silent })
  const rateLimiter = createRateLimiter(config.rateLimit)
  const server = createApp({ config, store, notifier, rateLimiter, log: silent })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    const home = await fetch(base + '/')
    assert.equal(home.status, 200)
    assert.match(home.headers.get('content-type'), /text\/html/)
    assert.match(await home.text(), /CTC/)

    const robots = await fetch(base + '/robots.txt')
    assert.match(robots.headers.get('content-type'), /text\/plain/)

    const asset = await fetch(base + '/assets/app.js')
    assert.match(asset.headers.get('cache-control'), /immutable/)
    assert.match(asset.headers.get('content-type'), /javascript/)

    assert.equal((await fetch(base + '/missing.png')).status, 404)
    assert.equal((await fetch(base + '/%2e%2e/secret.txt')).status, 404)
    assert.equal((await fetch(base + '/some-page')).status, 404) // главная, но со статусом 404
    assert.deepEqual(await (await fetch(base + '/api/health')).json(), { ok: true, telegram: false, pending: 0 })
    assert.equal((await fetch(base + '/lead', { method: 'POST' })).status, 404) // без /api — это уже не API
  } finally {
    rateLimiter.stop()
    await new Promise((r) => server.close(r))
    await rm(dir, { recursive: true, force: true })
  }
})

test('STATIC_DIR: скрытые файлы и папка сервера внутри сайта не отдаются', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ctc-static-'))
  const site = join(dir, 'site')
  const srv = join(site, 'ctc-server')
  await mkdir(join(srv, 'data'), { recursive: true })
  await writeFile(join(site, 'index.html'), '<!doctype html><title>CTC</title>')
  await writeFile(join(site, '.htaccess'), 'secret')
  await writeFile(join(srv, '.env'), 'TELEGRAM_BOT_TOKEN=secret')
  await writeFile(join(srv, 'package.json'), '{}')
  await writeFile(join(srv, 'data', 'leads.jsonl'), '{"phone":"+375"}')

  const config = { ...loadConfig({ STATIC_DIR: site }), serverRoot: srv, dataDir: join(srv, 'data') }
  const store = await createStore(config.dataDir)
  const notifier = createNotifier({ telegram: null, chatIds: [], store, log: silent })
  const rateLimiter = createRateLimiter(config.rateLimit)
  const server = createApp({ config, store, notifier, rateLimiter, log: silent })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    for (const p of ['/.htaccess', '/ctc-server/.env', '/ctc-server/package.json', '/ctc-server/data/leads.jsonl', '/ctc-server/', '/ctc-server']) {
      const res = await fetch(base + p)
      const body = await res.text()
      assert.ok(!body.includes('secret') && !body.includes('+375') && body !== '{}', `утечка по ${p}`)
    }
  } finally {
    rateLimiter.stop()
    await new Promise((r) => server.close(r))
    await rm(dir, { recursive: true, force: true })
  }
})
