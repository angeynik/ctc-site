import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

/**
 * robots.txt и sitemap.xml генерируются при сборке из VITE_SITE_URL,
 * чтобы адреса в них всегда совпадали с canonical.
 */
function seoFiles(siteUrl) {
  const base = siteUrl.replace(/\/$/, '')
  let isSsr = false
  return {
    name: 'ctc-seo-files',
    apply: 'build',
    configResolved(config) { isSsr = Boolean(config.build.ssr) },
    generateBundle() {
      if (isSsr) return
      if (!/^https?:\/\//.test(base)) this.error('VITE_SITE_URL должен быть полным адресом, например https://ctc-klimat.by')
      const lastmod = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          '  <url>',
          `    <loc>${base}/</loc>`,
          `    <lastmod>${lastmod}</lastmod>`,
          '    <changefreq>monthly</changefreq>',
          '    <priority>1.0</priority>',
          '  </url>',
          '</urlset>',
          '',
        ].join('\n'),
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [vue(), seoFiles(env.VITE_SITE_URL || 'https://ctc-klimat.by')],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      // В разработке заявки уходят на локальный server/ (npm run server:dev).
      proxy: { '/api': 'http://127.0.0.1:3010' },
    },
    ssgOptions: {
      formatting: 'none',
    },
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.spec.js'],
    },
  }
})
