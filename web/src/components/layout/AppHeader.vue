<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { company, navLinks } from '@/data/company.js'
import { useTheme } from '@/composables/useTheme.js'
import BrandMark from '@/components/ui/BrandMark.vue'

defineProps({ menuOpen: { type: Boolean, default: false } })
defineEmits(['toggle-menu'])

const { isDark, sync, toggle } = useTheme()
const desktopLinks = navLinks.filter((l) => !l.mobileOnly)
const active = ref('')
let observer = null

// Подвал с контактами короткий и не доходит до середины экрана — у самого низа страницы подсвечиваем «Контакты».
function onScroll() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
  if (atBottom) active.value = desktopLinks[desktopLinks.length - 1].href
}

onMounted(() => {
  sync()
  window.addEventListener('scroll', onScroll, { passive: true })
  // Подсветка пункта меню текущего раздела.
  const sections = desktopLinks.map((l) => document.querySelector(l.href)).filter(Boolean)
  if (!('IntersectionObserver' in window) || !sections.length) return
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) active.value = '#' + e.target.id
  }, { rootMargin: '-45% 0px -50% 0px' })
  sections.forEach((s) => observer.observe(s))
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <a href="#hero" class="logo" :aria-label="`${company.brand} — на главную`">
        <BrandMark />
        <span class="logo-copy"><span class="logo-name">{{ company.brand }}</span><span class="logo-sub">{{ company.tagline }}</span></span>
      </a>
      <nav class="desktop-nav" aria-label="Основное меню">
        <ul>
          <li v-for="link in desktopLinks" :key="link.href">
            <a :href="link.href" :class="{ active: active === link.href }" :aria-current="active === link.href ? 'true' : undefined">{{ link.label }}</a>
          </li>
        </ul>
      </nav>
      <div class="header-actions">
        <div class="header-phones">
          <a v-for="p in company.phones" :key="p.href" :href="p.href" class="header-phone">{{ p.display }} <span v-if="p.label" class="header-phone-label">{{ p.label }}</span></a>
        </div>
        <button type="button" class="theme-toggle" :aria-label="isDark ? 'Включить светлую тему' : 'Включить тёмную тему'" :aria-pressed="isDark" @click="toggle">{{ isDark ? '☀' : '🌙' }}</button>
        <a href="#form" class="btn btn-primary header-cta">Заявка</a>
        <button type="button" class="burger" :class="{ active: menuOpen }" aria-label="Меню" :aria-expanded="menuOpen" aria-controls="mobile-menu" @click="$emit('toggle-menu')"><span></span><span></span><span></span></button>
      </div>
    </div>
  </header>
</template>
