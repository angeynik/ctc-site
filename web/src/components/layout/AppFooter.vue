<script setup>
import { company } from '@/data/company.js'
import BrandMark from '@/components/ui/BrandMark.vue'
import MessengerIcon from '@/components/ui/MessengerIcon.vue'

defineEmits(['privacy'])
const year = new Date().getFullYear()
</script>

<template>
  <!-- Подвал совмещён с контактами: на него ведёт пункт меню «Контакты». -->
  <footer id="contacts" class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="logo footer-logo" href="#hero" :aria-label="`${company.brand} — на главную`">
            <BrandMark />
            <span class="logo-copy"><span class="logo-name">{{ company.brand }}</span><span class="logo-sub">{{ company.tagline }}</span></span>
          </a>
          <h2 class="footer-title">Свяжитесь с нами удобным способом</h2>
          <p class="footer-lead">Работаем по всей Беларуси. Главный офис — в Минске.</p>
        </div>

        <address class="footer-contacts">
          <div class="footer-contact">
            <h3>Телефоны</h3>
            <a v-for="p in company.phones" :key="p.href" :href="p.href" class="footer-phone">{{ p.display }}</a>
          </div>
          <div class="footer-contact">
            <h3>Email и мессенджеры</h3>
            <a :href="`mailto:${company.email}`">{{ company.email }}</a>
            <div class="footer-messengers">
              <a :href="company.messengers.telegram.href" target="_blank" rel="noopener" class="footer-messenger tg"><MessengerIcon name="telegram" />Telegram</a>
              <a :href="company.messengers.viber.href" class="footer-messenger vb"><MessengerIcon name="viber" />Viber</a>
            </div>
          </div>
          <div class="footer-contact">
            <h3>Адрес</h3>
            <a :href="company.address.mapUrl" target="_blank" rel="noopener">{{ company.address.full }}<span class="footer-map-hint">Открыть на Яндекс Картах ↗</span></a>
          </div>
          <div class="footer-contact">
            <h3>Режим работы</h3>
            <p v-for="h in company.hours" :key="h.days"><span class="footer-days">{{ h.days }}</span> {{ h.time }}</p>
          </div>
        </address>
      </div>

      <div class="footer-bottom">
        <div>© {{ company.foundedYear }}–{{ year }} {{ company.legalName }} · {{ company.domain }}</div>
        <button type="button" class="link-button" @click="$emit('privacy')">Политика обработки персональных данных</button>
      </div>
    </div>
  </footer>
</template>
