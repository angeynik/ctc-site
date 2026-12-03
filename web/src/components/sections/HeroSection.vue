<script setup>
import { hero } from '@/data/content.js'
import LineIcon from '@/components/ui/LineIcon.vue'
</script>

<template>
  <section id="hero" class="hero">
    <div class="container">
      <div class="hero-grid">
        <div>
          <span class="hero-badge">{{ hero.badge }}</span>
          <h1>{{ hero.title }}</h1>
          <p>{{ hero.text }}</p>
          <div class="hero-buttons">
            <a href="#form" class="btn btn-primary">Получить консультацию</a>
            <a href="#services" class="btn btn-outline btn-outline-light">Наши услуги</a>
          </div>
          <dl class="hero-stats">
            <div v-for="s in hero.stats" :key="s.label">
              <dt class="stat-label">{{ s.label }}</dt>
              <dd class="stat-value">{{ s.value }}</dd>
            </div>
          </dl>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="hero-3d">
            <div v-for="(t, i) in hero.tiles" :key="t.title" class="vent-box" :class="`vent-box-${i + 1}`">
              <LineIcon :name="t.icon" />
              <div class="vent-box-title">{{ t.title }}</div>
              <div class="vent-box-desc">{{ t.text }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
