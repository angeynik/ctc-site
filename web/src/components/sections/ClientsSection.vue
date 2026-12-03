<script setup>
import { clients } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import LineIcon from '@/components/ui/LineIcon.vue'
</script>

<template>
  <section id="clients" class="clients">
    <div class="container">
      <SectionHeader tag="НАШИ КЛИЕНТЫ" title="Нам доверяют крупнейшие предприятия" text="Более 800 успешно реализованных проектов по всей Беларуси" />
      <div class="clients-grid">
        <div v-for="c in clients" :key="c.title" class="client-card">
          <div class="client-logo"><LineIcon :name="c.icon" :stroke-width="1.5" /></div>
          <h3>{{ c.title }}</h3>
          <div class="client-location">{{ c.location }}</div>
          <p>{{ c.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
