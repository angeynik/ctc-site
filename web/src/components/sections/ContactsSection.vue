<script setup>
import { company } from '@/data/company.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
</script>

<template>
  <section id="contacts" class="contacts">
    <div class="container">
      <SectionHeader tag="КОНТАКТЫ" title="Свяжитесь с нами удобным способом" text="Работаем по всей Беларуси. Главный офис — в Минске." />
      <div class="contacts-grid">
        <address class="contacts-list">
          <div class="contact-item"><h3>Телефоны</h3><a v-for="p in company.phones" :key="p.href" :href="p.href">{{ p.display }}<template v-if="p.label"> ({{ p.label }})</template></a></div>
          <div class="contact-item"><h3>Email</h3><a :href="`mailto:${company.email}`">{{ company.email }}</a></div>
          <div class="contact-item"><h3>Адрес</h3><p>{{ company.address.full }}</p></div>
          <div class="contact-item"><h3>Режим работы</h3><p v-for="h in company.hours" :key="h.days">{{ h.days }}: {{ h.time }}</p></div>
          <div class="contact-item"><h3>Мессенджеры</h3><p><a class="inline-link" :href="company.messengers.telegram.href" target="_blank" rel="noopener">Telegram</a> · <a class="inline-link" :href="company.messengers.viber.href">Viber</a></p></div>
        </address>
        <div class="contact-address-card">
          <div class="address-icon" aria-hidden="true">📍</div>
          <h3>{{ company.legalName }}</h3>
          <p><strong>{{ company.address.full }}</strong></p>
          <p>Республика Беларусь</p>
          <a :href="company.phones[0].href" class="btn btn-primary">📞 Позвонить нам</a>
        </div>
      </div>
    </div>
  </section>
</template>
