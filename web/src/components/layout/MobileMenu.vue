<script setup>
import { watch, onMounted, onBeforeUnmount } from 'vue'
import { company, navLinks } from '@/data/company.js'
import { lockScroll, unlockScroll } from '@/composables/useScrollLock.js'

const props = defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['close'])

watch(() => props.open, (v) => (v ? lockScroll() : unlockScroll()))

function onKey(e) {
  if (e.key === 'Escape' && props.open) emit('close')
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  if (props.open) unlockScroll()
})
</script>

<template>
  <div class="mobile-overlay" :class="{ active: open }" @click="emit('close')"></div>
  <nav id="mobile-menu" class="mobile-menu" :class="{ active: open }" aria-label="Мобильное меню" :inert="!open || undefined">
    <ul>
      <li v-for="link in navLinks" :key="link.href"><a :href="link.href" @click="emit('close')">{{ link.label }}</a></li>
    </ul>
    <div class="mobile-contacts">
      <a v-for="p in company.phones" :key="p.href" :href="p.href">📞 {{ p.display }}<template v-if="p.label"> ({{ p.label }})</template></a>
      <a :href="`mailto:${company.email}`">✉ {{ company.email }}</a>
      <a href="#form" class="btn btn-primary mobile-cta" @click="emit('close')">Оставить заявку</a>
    </div>
  </nav>
</template>
