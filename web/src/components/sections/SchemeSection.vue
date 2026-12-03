<script setup>
import { computed, ref } from 'vue'
import { schemeIntro, schemeRooms } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'

const selected = ref(null)
const info = computed(() => schemeRooms.find((r) => r.id === selected.value) || schemeIntro)
</script>

<template>
  <section id="scheme" class="scheme-section">
    <div class="container">
      <SectionHeader tag="ИНТЕРАКТИВНАЯ СХЕМА" title="Что мы делаем в каждом помещении" text="Нажмите на помещение, чтобы узнать, какие работы мы выполняем" />
      <div class="scheme-wrapper">
        <div class="scheme-svg" role="group" aria-label="План помещений">
          <button
            v-for="r in schemeRooms" :key="r.id" type="button" class="scheme-room"
            :class="{ active: selected === r.id }" :aria-pressed="selected === r.id" aria-controls="scheme-info"
            :style="{ top: r.pos.top + '%', left: r.pos.left + '%', width: r.pos.width + '%', height: r.pos.height + '%' }"
            @click="selected = r.id"
          >{{ r.label }}</button>
        </div>
        <div id="scheme-info" class="scheme-info" aria-live="polite">
          <h3>{{ info.title }}</h3>
          <p>{{ info.desc }}</p>
          <ul><li v-for="item in info.items" :key="item">{{ item }}</li></ul>
        </div>
      </div>
    </div>
  </section>
</template>
