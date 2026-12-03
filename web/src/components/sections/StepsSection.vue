<script setup>
import { steps } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
</script>

<template>
  <section id="how-work" class="how-work">
    <div class="container">
      <SectionHeader tag="ЭТАПЫ РАБОТЫ" title="Как мы работаем" text="Прозрачный процесс от заявки до сдачи объекта в эксплуатацию" />
      <ol class="steps">
        <li v-for="(s, i) in steps" :key="s.title" class="step">
          <div class="step-num" aria-hidden="true">{{ i + 1 }}</div>
          <h3>{{ s.title }}</h3>
          <p>{{ s.text }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
