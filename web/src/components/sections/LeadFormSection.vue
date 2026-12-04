<script setup>
import { computed, reactive, ref, onMounted } from 'vue'
import { formPerks } from '@/data/content.js'
import { company } from '@/data/company.js'
import { COUNTRIES, formatPhone, normalizePhone, validateEmail, validateName } from '@/utils/validate.js'
import { sendLead } from '@/utils/api.js'
import { leadTopic } from '@/composables/useLeadTopic.js'

defineEmits(['privacy'])

const form = reactive({ name: '', country: 'BY', phone: '', email: '', message: '', consent: false, website: '' })
const errors = reactive({ name: '', phone: '', email: '', consent: '' })
const touched = reactive({ name: false, phone: false, email: false })
const status = ref('idle') // idle | sending | success | error
const serverError = ref('')
const submitTried = ref(false)
let mountedAt = 0
onMounted(() => { mountedAt = Date.now() })

const placeholder = computed(() => COUNTRIES[form.country].placeholder)
const CONTACT_REQUIRED = 'Укажите телефон или email'

function validateField(field) {
  switch (field) {
    case 'name':
      errors.name = validateName(form.name) ? '' : 'Введите имя (от 2 символов)'
      break
    case 'phone':
      errors.phone = !form.phone.trim() || normalizePhone(form.phone, form.country) ? '' : `Проверьте номер. Пример: ${placeholder.value}`
      break
    case 'email':
      errors.email = !form.email.trim() || validateEmail(form.email) ? '' : 'Проверьте email. Пример: name@mail.by'
      break
    case 'contact': {
      // Телефон и email по отдельности необязательны, но нужен хотя бы один.
      const missing = !form.phone.trim() && !form.email.trim()
      if (missing) {
        errors.phone = CONTACT_REQUIRED
        errors.email = CONTACT_REQUIRED
        return false
      }
      if (errors.phone === CONTACT_REQUIRED) errors.phone = ''
      if (errors.email === CONTACT_REQUIRED) errors.email = ''
      return true
    }
    case 'consent':
      errors.consent = form.consent ? '' : 'Нужно согласие на обработку персональных данных'
      break
  }
  return !errors[field]
}

// Повторная проверка пары «телефон/email» после того, как пользователь уже пытался отправить форму.
function revalidateContacts() {
  if (!submitTried.value) return
  validateField('phone')
  validateField('email')
  validateField('contact')
}

function onBlur(field) {
  touched[field] = true
  if (field === 'phone' && form.phone) form.phone = formatPhone(form.phone, form.country)
  validateField(field)
  if (field === 'phone' || field === 'email') revalidateContacts()
}

function onPhoneInput(e) {
  // При удалении символов не переформатируем, иначе «)» и «-» нельзя стереть.
  if (!e.inputType || !e.inputType.startsWith('delete')) {
    form.phone = formatPhone(e.target.value, form.country)
  } else {
    form.phone = e.target.value
  }
  if (touched.phone) validateField('phone')
  revalidateContacts()
}

function onCountryChange() {
  form.phone = form.phone ? formatPhone(form.phone, form.country) : ''
  if (touched.phone) validateField('phone')
}

function clearTopic() { leadTopic.value = '' }

async function submit() {
  serverError.value = ''
  submitTried.value = true
  const ok = ['name', 'phone', 'email', 'contact', 'consent'].map(validateField).every(Boolean)
  Object.assign(touched, { name: true, phone: true, email: true })
  if (!ok) {
    const first = ['name', 'phone', 'email', 'consent'].find((f) => errors[f])
    document.getElementById(`lead-${first}`)?.focus()
    return
  }
  status.value = 'sending'
  try {
    await sendLead({
      name: form.name.trim(),
      phone: form.phone.trim() ? normalizePhone(form.phone, form.country) : '',
      email: form.email.trim(),
      message: form.message.trim(),
      topic: leadTopic.value,
      consent: form.consent,
      website: form.website, // honeypot: люди это поле не видят
      elapsedMs: Date.now() - mountedAt,
    })
    status.value = 'success'
    Object.assign(form, { name: '', phone: '', email: '', message: '', consent: false, website: '' })
    Object.assign(touched, { name: false, phone: false, email: false })
    submitTried.value = false
    leadTopic.value = ''
  } catch (err) {
    status.value = 'error'
    serverError.value = err.status === 429
      ? 'Слишком много заявок подряд. Попробуйте через несколько минут или позвоните нам.'
      : 'Не удалось отправить заявку. Позвоните нам или напишите на почту — мы ответим.'
  }
}
</script>

<template>
  <section id="form" class="form-section">
    <div class="container">
      <div class="section-header">
        <span class="section-tag">БЕСПЛАТНАЯ КОНСУЛЬТАЦИЯ</span>
        <h2>Оставьте заявку — мы вам перезвоним</h2>
        <p>Ответим на все вопросы по вашему объекту, рассчитаем стоимость и предложим оптимальное решение.</p>
      </div>
      <div class="form-wrapper">
        <div class="form-promo"><span class="form-promo-icon" aria-hidden="true">✓</span><strong>Бесплатная консультация</strong></div>
        <ul class="form-checks">
          <li v-for="perk in formPerks" :key="perk" class="form-check">{{ perk }}</li>
        </ul>

        <div v-if="status === 'success'" class="form-result success" role="status">
          <div class="form-result-icon" aria-hidden="true">✓</div>
          <h3>Заявка отправлена</h3>
          <p>Спасибо! Мы свяжемся с вами в ближайшее время.</p>
          <button type="button" class="btn btn-outline" @click="status = 'idle'">Отправить ещё одну</button>
        </div>

        <form v-else novalidate @submit.prevent="submit">
          <div v-if="leadTopic" class="form-topic">
            <span>Тема: <strong>{{ leadTopic }}</strong></span>
            <button type="button" class="form-topic-clear" aria-label="Убрать тему" @click="clearTopic">✕</button>
          </div>

          <div class="form-group">
            <label for="lead-name">Ваше имя *</label>
            <input id="lead-name" v-model="form.name" type="text" name="name" autocomplete="name" maxlength="100" placeholder="Иван Иванов" :class="{ error: errors.name }" :aria-invalid="!!errors.name" aria-describedby="lead-name-err" @blur="onBlur('name')" @input="touched.name && validateField('name')">
            <div id="lead-name-err" class="form-error" aria-live="polite">{{ errors.name }}</div>
          </div>

          <p class="form-hint">Телефон или email — заполните хотя бы одно</p>

          <div class="form-group">
            <label for="lead-phone">Номер телефона</label>
            <div class="phone-row">
              <select v-model="form.country" class="country-select" aria-label="Страна номера" @change="onCountryChange">
                <option v-for="(c, code) in COUNTRIES" :key="code" :value="code">{{ c.label }}</option>
              </select>
              <input id="lead-phone" :value="form.phone" type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="22" :placeholder="placeholder" :class="{ error: errors.phone }" :aria-invalid="!!errors.phone" aria-describedby="lead-phone-err" @input="onPhoneInput" @blur="onBlur('phone')">
            </div>
            <div id="lead-phone-err" class="form-error" aria-live="polite">{{ errors.phone }}</div>
          </div>

          <div class="form-group">
            <label for="lead-email">Email</label>
            <input id="lead-email" v-model="form.email" type="email" name="email" autocomplete="email" maxlength="254" placeholder="example@mail.by" :class="{ error: errors.email }" :aria-invalid="!!errors.email" aria-describedby="lead-email-err" @blur="onBlur('email')" @input="touched.email && validateField('email'); revalidateContacts()">
            <div id="lead-email-err" class="form-error" aria-live="polite">{{ errors.email }}</div>
          </div>

          <div class="form-group">
            <label for="lead-message">Комментарий (необязательно)</label>
            <textarea id="lead-message" v-model="form.message" name="message" rows="3" maxlength="2000" placeholder="Опишите ваш объект или задачу..."></textarea>
          </div>

          <!-- Ловушка для ботов: скрыта от людей и от экранных дикторов -->
          <div class="hp-field" aria-hidden="true">
            <label for="lead-website">Сайт</label>
            <input id="lead-website" v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off">
          </div>

          <div class="form-group consent">
            <label class="consent-label">
              <input id="lead-consent" v-model="form.consent" type="checkbox" :aria-invalid="!!errors.consent" aria-describedby="lead-consent-err" @change="validateField('consent')">
              <span>Даю согласие на обработку моих персональных данных для рассмотрения заявки, в том числе на их передачу через Telegram. С <button type="button" class="link-button" @click="$emit('privacy')">Политикой обработки персональных данных</button> и рисками такой передачи ознакомлен(а)</span>
            </label>
            <div id="lead-consent-err" class="form-error" aria-live="polite">{{ errors.consent }}</div>
          </div>

          <div v-if="status === 'error'" class="form-result error" role="alert">
            <p>{{ serverError }}</p>
            <p><a :href="company.phones[0].href">{{ company.phones[0].display }}</a> · <a :href="`mailto:${company.email}`">{{ company.email }}</a></p>
          </div>

          <button type="submit" class="btn btn-primary form-submit" :disabled="status === 'sending'">
            {{ status === 'sending' ? 'Отправляем…' : 'Получить консультацию' }}
          </button>
        </form>
      </div>
    </div>
  </section>
</template>
