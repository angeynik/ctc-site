import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}

/**
 * Раздача собранного сайта (web/dist), если хостинг направляет в Node-приложение все запросы домена.
 * Возвращает false, если файл не найден и запрос нужно обработать дальше.
 */
export function createStaticHandler(rootDir, { exclude = [] } = {}) {
  const root = normalize(rootDir + sep)
  // Папки, которые нельзя отдавать даже если они внутри сайта (сам сервер: .env, data/ с заявками).
  const blocked = exclude.map((d) => normalize(d + sep))

  async function fileFor(pathname) {
    let rel
    try { rel = decodeURIComponent(pathname) } catch { return null }
    if (rel.includes('\0')) return null
    // Скрытые файлы и папки (.env, .git, .pm2 …) не отдаём никогда.
    if (rel.split('/').some((seg) => seg.startsWith('.'))) return null
    let file = normalize(join(root, rel))
    if (!file.startsWith(root)) return null // выход за пределы папки сайта
    if (blocked.some((b) => file.startsWith(b) || file + sep === b)) return null
    try {
      const st = await stat(file)
      if (st.isDirectory()) {
        file = join(file, 'index.html')
        await stat(file)
      }
      return file
    } catch {
      return null
    }
  }

  return async function serveStatic(req, res, pathname) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return false
    let file = await fileFor(pathname)
    let status = 200
    if (!file) {
      // Одностраничный сайт: адреса без расширения отдают главную, отсутствующие файлы — 404.
      if (extname(pathname)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Not found')
        return true
      }
      file = await fileFor('/index.html')
      if (!file) return false
      status = pathname === '/' ? 200 : 404
    }
    const st = await stat(file)
    res.writeHead(status, {
      'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    if (req.method === 'HEAD') { res.end(); return true }
    createReadStream(file).pipe(res)
    return true
  }
}
