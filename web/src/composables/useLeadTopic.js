import { ref } from 'vue'

// Тема заявки: заполняется, когда посетитель переходит к форме из окна услуги.
export const leadTopic = ref('')

export function goToForm(topic = '') {
  leadTopic.value = topic
  const form = document.getElementById('form')
  if (!form) return
  form.scrollIntoView({ behavior: 'smooth', block: 'start' })
  setTimeout(() => document.getElementById('lead-name')?.focus({ preventScroll: true }), 500)
}
