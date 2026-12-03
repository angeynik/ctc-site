<script setup>
import { portfolio } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SvgArt from '@/components/ui/SvgArt.vue'
</script>

<template>
  <section id="portfolio" class="portfolio">
    <div class="container">
      <SectionHeader tag="НАШИ ОБЪЕКТЫ" title="Реализованные проекты" text="Более 800 успешно сданных объектов по всей Беларуси — от знаковых государственных зданий до торговых центров и промышленных предприятий" />
      <div class="portfolio-grid">
        <article v-for="p in portfolio" :key="p.title" class="portfolio-card">
          <SvgArt class="portfolio-img" :name="p.art" :label="`Иллюстрация: ${p.artLabel}`" />
          <div class="portfolio-body">
            <span class="portfolio-category">{{ p.category }}</span>
            <h3>{{ p.title }}</h3>
            <p>{{ p.text }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
