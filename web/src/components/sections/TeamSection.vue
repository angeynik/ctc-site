<script setup>
import { team } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SpotIcon from '@/components/ui/SpotIcon.vue'
</script>

<template>
  <section id="team" class="team">
    <div class="container">
      <SectionHeader tag="НАША КОМАНДА" title="Квалификация персонала" text="Специалисты с многолетним опытом и подтверждённой квалификацией" />
      <div class="team-grid">
        <div v-for="t in team" :key="t.title" class="team-card">
          <SpotIcon class="team-icon" :name="t.icon" />
          <h3>{{ t.title }}</h3>
          <p>{{ t.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
