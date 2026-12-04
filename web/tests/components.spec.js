import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import FaqSection from '@/components/sections/FaqSection.vue'
import SchemeSection from '@/components/sections/SchemeSection.vue'
import LeadFormSection from '@/components/sections/LeadFormSection.vue'
import { leadTopic } from '@/composables/useLeadTopic.js'
import { faq, schemeRooms } from '@/data/content.js'

describe('FaqSection', () => {
  it('раскрывает один вопрос за раз и выставляет aria-expanded', async () => {
    const w = mount(FaqSection)
    const buttons = w.findAll('.faq-question')
    expect(buttons).toHaveLength(faq.length)
    await buttons[0].trigger('click')
    expect(buttons[0].attributes('aria-expanded')).toBe('true')
    await buttons[1].trigger('click')
    expect(buttons[0].attributes('aria-expanded')).toBe('false')
    expect(buttons[1].attributes('aria-expanded')).toBe('true')
    await buttons[1].trigger('click')
    expect(w.findAll('.faq-item.active')).toHaveLength(0)
  })
})

describe('SchemeSection', () => {
  it('показывает описание выбранного помещения', async () => {
    const w = mount(SchemeSection)
    const rooms = w.findAll('.scheme-room')
    expect(rooms.every((r) => r.element.tagName === 'BUTTON')).toBe(true)
    await rooms[1].trigger('click')
    expect(w.find('.scheme-info h3').text()).toBe(schemeRooms[1].title)
    expect(rooms[1].attributes('aria-pressed')).toBe('true')
  })
})

describe('LeadFormSection', () => {
  let fetchMock
  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    leadTopic.value = ''
  })
  afterEach(() => vi.unstubAllGlobals())

  async function fill(w, { name = 'Иван', phone = '291234567', consent = true } = {}) {
    await w.find('#lead-name').setValue(name)
    const phoneInput = w.find('#lead-phone')
    phoneInput.element.value = phone
    await phoneInput.trigger('input')
    if (consent) await w.find('#lead-consent').setValue(true)
  }

  it('не отправляет невалидную форму и показывает ошибки', async () => {
    const w = mount(LeadFormSection, { attachTo: document.body })
    await w.find('form').trigger('submit')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(w.find('#lead-name-err').text()).not.toBe('')
    expect(w.find('#lead-phone-err').text()).not.toBe('')
    expect(w.find('#lead-consent-err').text()).not.toBe('')
    w.unmount()
  })

  it('невалидный номер не проходит без blur (отправка по Enter)', async () => {
    const w = mount(LeadFormSection)
    await fill(w, { phone: '2912' })
    await w.find('form').trigger('submit')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('отправляет нормализованные данные и показывает успех', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, id: 'x' }) })
    leadTopic.value = 'Поставка оборудования'
    const w = mount(LeadFormSection)
    await fill(w)
    await w.find('form').trigger('submit')
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, opts] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/lead')
    const body = JSON.parse(opts.body)
    expect(body).toMatchObject({ name: 'Иван', phone: '+375291234567', consent: true, topic: 'Поставка оборудования', website: '' })
    expect(w.find('.form-result.success').exists()).toBe(true)
    expect(leadTopic.value).toBe('')
  })

  it('отправляет заявку только с email, без телефона', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true, id: 'x' }) })
    const w = mount(LeadFormSection)
    await w.find('#lead-name').setValue('Анна')
    await w.find('#lead-email').setValue('anna@mail.by')
    await w.find('#lead-consent').setValue(true)
    await w.find('form').trigger('submit')
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledOnce()
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body).toMatchObject({ name: 'Анна', phone: '', email: 'anna@mail.by' })
  })

  it('без телефона и email просит указать хотя бы одно; ошибка снимается после ввода email', async () => {
    const w = mount(LeadFormSection)
    await w.find('#lead-name').setValue('Анна')
    await w.find('#lead-consent').setValue(true)
    await w.find('form').trigger('submit')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(w.find('#lead-phone-err').text()).toBe('Укажите телефон или email')
    expect(w.find('#lead-email-err').text()).toBe('Укажите телефон или email')
    await w.find('#lead-email').setValue('anna@mail.by')
    expect(w.find('#lead-phone-err').text()).toBe('')
    expect(w.find('#lead-email-err').text()).toBe('')
  })

  it('при ошибке сервера показывает контакты для связи', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 502, json: async () => ({ ok: false }) })
    const w = mount(LeadFormSection)
    await fill(w)
    await w.find('form').trigger('submit')
    await flushPromises()
    const err = w.find('.form-result.error')
    expect(err.exists()).toBe(true)
    expect(err.text()).toContain('+375 (17) 221-10-01')
  })
})
