<script setup>
import { guarantees } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import ShieldIcon from '@/components/ui/ShieldIcon.vue'
</script>

<template>
  <section id="guarantees" class="guarantees">
    <div class="container">
      <SectionHeader tag="ГАРАНТИИ" title="Наши гарантии качества" text="Мы уверены в качестве своей работы и подтверждаем это гарантиями" />
      <div class="guarantees-grid">
        <div v-for="g in guarantees" :key="g.title" class="guarantee-card">
          <div class="guarantee-icon"><ShieldIcon /></div>
          <div class="guarantee-head">
            <div class="guarantee-value">{{ g.value }}</div>
            <h3>{{ g.title }}</h3>
          </div>
          <p>{{ g.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
