<script setup>
import { clients } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SpotIcon from '@/components/ui/SpotIcon.vue'
</script>

<template>
  <section id="clients" class="clients">
    <div class="container">
      <SectionHeader tag="НАШИ КЛИЕНТЫ" title="Нам доверяют крупнейшие предприятия" text="Более 800 успешно реализованных проектов по всей Беларуси" />
      <div class="clients-grid">
        <div v-for="c in clients" :key="c.title" class="client-card">
          <SpotIcon class="client-logo" :name="c.icon" />
          <h3>{{ c.title }}</h3>
          <div class="client-location">{{ c.location }}</div>
          <p>{{ c.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
