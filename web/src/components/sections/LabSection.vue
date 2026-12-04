<script setup>
import { lab } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SpotIcon from '@/components/ui/SpotIcon.vue'
</script>

<template>
  <section id="lab" class="lab">
    <div class="container">
      <SectionHeader tag="АККРЕДИТОВАННАЯ ЛАБОРАТОРИЯ" title="Собственная испытательная лаборатория" text="Аккредитация на соответствие ГОСТ ISO/IEC 17025-2019 — действующей редакции международного стандарта ISO/IEC 17025" />
      <div class="lab-grid">
        <div class="lab-content">
          <h3>Что даёт аккредитация?</h3>
          <p>{{ lab.intro }}</p>
          <p>Аккредитация позволяет нам:</p>
          <ul class="check-list">
            <li v-for="b in lab.benefits" :key="b">{{ b }}</li>
          </ul>
          <div class="lab-equipment">
            <h4 class="lab-equipment-title"><SpotIcon class="lab-equipment-icon" name="lab" />Измерительное оборудование</h4>
            <p v-html="lab.equipment"></p>
          </div>
        </div>
        <div>
          <h3 class="lab-standards-title">Работаем по стандартам</h3>
          <ul class="lab-standards">
            <li v-for="s in lab.standards" :key="s.code" class="lab-standard">
              <SpotIcon class="lab-standard-icon" :name="s.icon" />
              <span><strong>{{ s.code }}</strong><br><span class="lab-standard-desc">{{ s.title }}</span></span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
