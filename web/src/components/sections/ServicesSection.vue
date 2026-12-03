<script setup>
import { services } from '@/data/services.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SvgArt from '@/components/ui/SvgArt.vue'

defineEmits(['open'])
</script>

<template>
  <section id="services" class="services">
    <div class="container">
      <SectionHeader tag="НАШИ УСЛУГИ" title="Полный цикл работ с инженерными системами" text="От проектирования и монтажа до испытаний, автоматизации и сервисного обслуживания" />
      <div class="services-grid">
        <article v-for="s in services" :key="s.id" class="service-card">
          <SvgArt class="service-illustration" :name="s.art" :label="s.artLabel" />
          <h3>{{ s.title }}</h3>
          <p>{{ s.text }}</p>
          <button type="button" class="service-link" :aria-label="`Подробнее: ${s.title}`" @click="$emit('open', s.id)">Подробнее →</button>
        </article>
      </div>
    </div>
  </section>
</template>
