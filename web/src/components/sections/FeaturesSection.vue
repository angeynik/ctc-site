<script setup>
import { features } from '@/data/content.js'
</script>

<template>
  <section class="features" aria-label="Наши преимущества">
    <div class="container">
      <div class="features-grid">
        <div v-for="f in features" :key="f.title" class="feature-card">
          <div class="feature-icon" aria-hidden="true">{{ f.icon }}</div>
          <h3>{{ f.title }}</h3>
          <p>{{ f.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
