import { describe, it, expect } from 'vitest'
import { normalizePhone, validatePhone, formatPhone, validateEmail, validateName } from '@/utils/validate.js'

describe('normalizePhone', () => {
  it.each([
    ['+375 (29) 123-45-67', 'BY', '+375291234567'],
    ['375291234567', 'BY', '+375291234567'],
    ['80291234567', 'BY', '+375291234567'],
    ['291234567', 'BY', '+375291234567'],
    ['+7 (912) 345-67-89', 'RU', '+79123456789'],
    ['89123456789', 'RU', '+79123456789'],
    ['+48 123 456 789', 'OTHER', '+48123456789'],
  ])('%s (%s) → %s', (input, country, expected) => {
    expect(normalizePhone(input, country)).toBe(expected)
  })

  it.each([
    ['+375 29 123', 'BY'],
    ['+3752912345678', 'BY'],
    ['+7 912 345', 'RU'],
    ['12345', 'OTHER'],
    ['1234567890123456', 'OTHER'],
    ['', 'BY'],
  ])('отклоняет %s (%s)', (input, country) => {
    expect(normalizePhone(input, country)).toBeNull()
    expect(validatePhone(input, country)).toBe(false)
  })
})

describe('formatPhone', () => {
  it('форматирует белорусский номер по мере ввода', () => {
    expect(formatPhone('2', 'BY')).toBe('+375 (2')
    expect(formatPhone('29', 'BY')).toBe('+375 (29)')
    expect(formatPhone('29123', 'BY')).toBe('+375 (29) 123')
    expect(formatPhone('291234567', 'BY')).toBe('+375 (29) 123-45-67')
  })
  it('убирает код страны и 80, обрезает лишние цифры', () => {
    expect(formatPhone('+375291234567999', 'BY')).toBe('+375 (29) 123-45-67')
    expect(formatPhone('80291234567', 'BY')).toBe('+375 (29) 123-45-67')
  })
  it('форматирует российский номер', () => {
    expect(formatPhone('89123456789', 'RU')).toBe('+7 (912) 345-67-89')
  })
  it('для других стран оставляет + и цифры', () => {
    expect(formatPhone('48 123-456', 'OTHER')).toBe('+48123456')
    expect(formatPhone('', 'OTHER')).toBe('')
  })
})

describe('validateEmail / validateName', () => {
  it('email', () => {
    expect(validateEmail('info@ctc-klimat.by')).toBe(true)
    expect(validateEmail('a@b.c')).toBe(false)
    expect(validateEmail('no-at.by')).toBe(false)
    expect(validateEmail('a b@c.by')).toBe(false)
    expect(validateEmail('')).toBe(false)
  })
  it('name', () => {
    expect(validateName('Ян')).toBe(true)
    expect(validateName(' И ')).toBe(false)
    expect(validateName('x'.repeat(101))).toBe(false)
  })
})
