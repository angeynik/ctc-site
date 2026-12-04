// Та же логика, что и в web/src/utils/validate.js; сервер не доверяет проверкам браузера.

export function normalizePhone(value) {
  const d = String(value ?? '').replace(/\D/g, '')
  return /^\d{7,15}$/.test(d) ? '+' + d : null
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/

function str(v, max) {
  if (v === undefined || v === null) return ''
  if (typeof v !== 'string') return null
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()
  return s.length > max ? null : s
}

/**
 * Проверяет и нормализует заявку.
 * @returns {{ ok: true, lead: object, spam: boolean } | { ok: false, errors: Record<string,string> }}
 */
export function validateLead(body, { minFillMs = 0 } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errors: { body: 'invalid' } }
  }
  const errors = {}
  const name = str(body.name, 100)
  const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const phone = rawPhone ? normalizePhone(rawPhone) : ''
  const email = str(body.email, 254)
  const message = str(body.message, 2000)
  const topic = str(body.topic, 200)

  if (!name || name.length < 2) errors.name = 'required'
  // Телефон и email по отдельности необязательны, но нужен хотя бы один способ связи.
  if (rawPhone && !phone) errors.phone = 'invalid'
  if (email === null || (email && !EMAIL_RE.test(email))) errors.email = 'invalid'
  if (!rawPhone && !email && !errors.email) errors.contact = 'phone_or_email_required'
  if (message === null) errors.message = 'too_long'
  if (topic === null) errors.topic = 'too_long'
  if (body.consent !== true) errors.consent = 'required'
  if (Object.keys(errors).length) return { ok: false, errors }

  const elapsed = Number(body.elapsedMs)
  const spam = Boolean(body.website) || (Number.isFinite(elapsed) && elapsed < minFillMs)

  return { ok: true, spam, lead: { name, phone, email, message, topic } }
}
