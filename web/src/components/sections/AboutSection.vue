<script setup>
import { about } from '@/data/content.js'
</script>

<template>
  <section id="about" class="about">
    <div class="container">
      <div class="about-grid">
        <div>
          <span class="section-tag">О КОМПАНИИ</span>
          <h2>Более 20 лет создаём комфортный микроклимат</h2>
          <div class="about-experience-pill"><span class="experience-number">20+</span><span>лет на рынке вентиляции</span></div>
          <p v-for="(p, i) in about.paragraphs" :key="i" v-html="p"></p>
          <div class="directions">
            <h3>Основные направления деятельности</h3>
            <ol class="directions-list">
              <li v-for="(d, i) in about.directions" :key="d.title" class="direction-item">
                <span class="direction-num" aria-hidden="true">{{ i + 1 }}</span>
                <p><strong>{{ d.title }}</strong> {{ d.text }}</p>
              </li>
            </ol>
          </div>
        </div>
        <div>
          <dl class="about-stats">
            <div v-for="s in about.stats" :key="s.label" class="about-stat">
              <dt class="about-stat-label">{{ s.label }}</dt>
              <dd class="about-stat-value">{{ s.value }}</dd>
            </div>
          </dl>
          <div class="about-features">
            <div v-for="f in about.features" :key="f.title" class="about-feature">
              <div class="about-feature-icon" aria-hidden="true">{{ f.icon }}</div>
              <h4>{{ f.title }}</h4>
              <p>{{ f.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
