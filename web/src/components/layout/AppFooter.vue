<script setup>
import { company, navLinks } from '@/data/company.js'
import { services } from '@/data/services.js'
import BrandMark from '@/components/ui/BrandMark.vue'

defineEmits(['privacy'])
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <a class="logo footer-logo" href="#hero" :aria-label="`${company.brand} — на главную`">
            <BrandMark />
            <span class="logo-copy"><span class="logo-name">{{ company.brand }}</span><span class="logo-sub">{{ company.tagline }}</span></span>
          </a>
          <p>Услуги в области вентиляции и кондиционирования в Минске и по всей Беларуси. Аккредитованная лаборатория аэродинамических испытаний.</p>
        </div>
        <div class="footer-col">
          <h4>Разделы</h4>
          <a href="#hero">Главная</a>
          <a v-for="l in navLinks" :key="l.href" :href="l.href">{{ l.label }}</a>
        </div>
        <div class="footer-col">
          <h4>Услуги</h4>
          <a v-for="s in services" :key="s.id" href="#services">{{ s.title }}</a>
        </div>
        <div class="footer-col">
          <h4>Контакты</h4>
          <a v-for="p in company.phones" :key="p.href" :href="p.href">{{ p.display }}</a>
          <a :href="`mailto:${company.email}`">{{ company.email }}</a>
          <a :href="company.address.mapUrl" target="_blank" rel="noopener">{{ company.address.full }}</a>
        </div>
      </div>
      <div class="footer-bottom">
        <div>© {{ company.foundedYear }}–{{ year }} {{ company.legalName }} · {{ company.domain }}</div>
        <button type="button" class="link-button" @click="$emit('privacy')">Политика обработки персональных данных</button>
      </div>
    </div>
  </footer>
</template>
