import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateLead } from '../src/validate.js'

const good = { name: 'Иван', phone: '+375291234567', email: '', message: 'Нужны испытания', consent: true, website: '', elapsedMs: 10000 }

test('принимает корректную заявку и нормализует телефон', () => {
  const r = validateLead({ ...good, phone: '+375 (29) 123-45-67', name: '  Иван  ' })
  assert.equal(r.ok, true)
  assert.equal(r.spam, false)
  assert.deepEqual(r.lead, { name: 'Иван', phone: '+375291234567', email: '', message: 'Нужны испытания', topic: '' })
})

test('отклоняет без согласия, с плохим телефоном и email', () => {
  const r = validateLead({ ...good, consent: 'yes', phone: '123', email: 'bad@' })
  assert.equal(r.ok, false)
  assert.deepEqual(Object.keys(r.errors).sort(), ['consent', 'email', 'phone'])
})

test('отклоняет не-строки и слишком длинные поля', () => {
  assert.equal(validateLead({ ...good, name: { x: 1 } }).ok, false)
  assert.equal(validateLead({ ...good, message: 'x'.repeat(2001) }).ok, false)
  assert.equal(validateLead(null).ok, false)
  assert.equal(validateLead([good]).ok, false)
})

test('помечает спам: заполнен honeypot или форма заполнена слишком быстро', () => {
  assert.equal(validateLead({ ...good, website: 'http://spam' }).spam, true)
  assert.equal(validateLead({ ...good, elapsedMs: 300 }, { minFillMs: 2500 }).spam, true)
  assert.equal(validateLead({ ...good, elapsedMs: 9000 }, { minFillMs: 2500 }).spam, false)
})

test('вырезает управляющие символы', () => {
  const r = validateLead({ ...good, name: 'Ив\u0000ан' })
  assert.equal(r.lead.name, 'Иван')
})

test('достаточно email без телефона и телефона без email', () => {
  const byEmail = validateLead({ ...good, phone: '', email: 'ivan@mail.by' })
  assert.equal(byEmail.ok, true)
  assert.equal(byEmail.lead.phone, '')
  assert.equal(byEmail.lead.email, 'ivan@mail.by')
  const byPhone = validateLead({ ...good, email: '' })
  assert.equal(byPhone.ok, true)
})

test('без телефона и email — ошибка contact', () => {
  const r = validateLead({ ...good, phone: '', email: '' })
  assert.equal(r.ok, false)
  assert.deepEqual(Object.keys(r.errors), ['contact'])
  // неверный email без телефона — ошибка именно email, а не contact
  assert.deepEqual(Object.keys(validateLead({ ...good, phone: '', email: 'bad@' }).errors), ['email'])
})
