import { createServer } from 'node:http'
import { validateLead } from './validate.js'
import { createStaticHandler } from './static.js'

const MAX_BODY = 16 * 1024

function send(res, status, data, headers = {}) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too large'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

/**
 * Приводит путь API к виду /api/... — хостинг может подключить приложение по префиксу и не срезать его.
 * Если приложение раздаёт ещё и сайт (staticDir), пути вне /api/ считаются страницами сайта.
 */
export function normalizePath(pathname, { serveSite = false } = {}) {
  const p = pathname.replace(/\/+$/, '') || '/'
  const i = p.indexOf('/api/')
  if (i >= 0) return p.slice(i)
  if (serveSite) return null
  return '/api' + p
}

function clientIp(req, trustProxy) {
  if (trustProxy) {
    const xff = req.headers['x-forwarded-for']
    if (typeof xff === 'string' && xff) return xff.split(',')[0].trim()
  }
  return req.socket.remoteAddress || 'unknown'
}

/**
 * HTTP API:
 *   POST /api/lead   — принять заявку
 *   GET  /api/health — состояние сервиса
 */
export function createApp({ config, store, notifier, rateLimiter, handleUpdate = null, log = console }) {
  const allowed = new Set(config.corsOrigins)
  const serveStatic = config.staticDir
    ? createStaticHandler(config.staticDir, { exclude: [config.serverRoot, config.dataDir].filter(Boolean) })
    : null

  function corsHeaders(req) {
    const origin = req.headers.origin
    if (origin && allowed.has(origin)) {
      return { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
    }
    return {}
  }

  async function handleLead(req, res, cors) {
    const ip = clientIp(req, config.trustProxy)
    if (!rateLimiter.take(ip)) return send(res, 429, { ok: false, error: 'rate_limited' }, cors)

    if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
      return send(res, 415, { ok: false, error: 'json_required' }, cors)
    }
    let body
    try {
      body = JSON.parse(await readBody(req))
    } catch (e) {
      return send(res, e.status || 400, { ok: false, error: e.status === 413 ? 'too_large' : 'bad_json' }, cors)
    }

    const result = validateLead(body, { minFillMs: config.minFillMs })
    if (!result.ok) return send(res, 422, { ok: false, error: 'validation', fields: result.errors }, cors)

    if (result.spam) {
      // Ботам отвечаем как обычно, чтобы они не подбирали обход.
      log.info('[lead] отброшена как спам')
      return send(res, 200, { ok: true }, cors)
    }

    let record
    try {
      record = await store.addLead(result.lead)
    } catch (e) {
      log.error('[lead] не удалось сохранить:', e.message)
      return send(res, 500, { ok: false, error: 'storage' }, cors)
    }
    log.info(`[lead] принята ${record.id}`)
    // Заявка уже сохранена; доставку в Telegram не ждём дольше нескольких секунд.
    await Promise.race([
      notifier.deliver(record).catch((e) => log.error('[lead] доставка:', e.message)),
      new Promise((r) => setTimeout(r, 5000).unref?.()),
    ])
    return send(res, 200, { ok: true, id: record.id }, cors)
  }

  async function handleWebhook(req, res) {
    const secret = config.telegram.webhookSecret
    if (!handleUpdate || !secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) {
      return send(res, 403, { ok: false })
    }
    let update
    try { update = JSON.parse(await readBody(req)) } catch { return send(res, 400, { ok: false }) }
    // Отвечаем Telegram сразу, обрабатываем после — иначе медленный ответ вызовет повторную доставку.
    send(res, 200, { ok: true })
    handleUpdate(update).catch((e) => log.error('[bot] обработка сообщения:', e.message))
  }

  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost')
    // Хостинг может подключить приложение по префиксу (например, /api) и не срезать его — приводим к /api/...
    const path = normalizePath(url.pathname, { serveSite: Boolean(serveStatic) })
    const cors = corsHeaders(req)
    // Процесс на хостинге может «спать»: каждое обращение — повод дослать недоставленные заявки.
    if (store.pendingLeads().length) notifier.flush().catch((e) => log.error('[notifier]', e.message))
    try {
      if (path === null) {
        if (await serveStatic(req, res, url.pathname)) return
        return send(res, 404, { ok: false, error: 'not_found' })
      }
      if (req.method === 'OPTIONS' && path.startsWith('/api/')) {
        res.writeHead(204, {
          ...cors,
          'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        })
        return res.end()
      }
      if (path === '/api/telegram/webhook' && req.method === 'POST') {
        return await handleWebhook(req, res)
      }
      if (path === '/api/lead') {
        if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'method' }, { ...cors, Allow: 'POST' })
        return await handleLead(req, res, cors)
      }
      if (path === '/api/health' && req.method === 'GET') {
        return send(res, 200, {
          ok: true,
          telegram: Boolean(config.telegram.token && config.telegram.managerChatIds.length),
          pending: store.pendingLeads().length,
        }, cors)
      }
      return send(res, 404, { ok: false, error: 'not_found' }, cors)
    } catch (e) {
      log.error('[http]', e)
      if (!res.headersSent) send(res, 500, { ok: false, error: 'internal' }, cors)
    }
  })
}
