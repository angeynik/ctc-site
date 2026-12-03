<script setup>
import { ref } from 'vue'
import { faq } from '@/data/content.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'

const openIndex = ref(-1)
function toggle(i) { openIndex.value = openIndex.value === i ? -1 : i }
</script>

<template>
  <section id="faq" class="faq">
    <div class="container">
      <SectionHeader tag="ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ" title="Ответы на ваши вопросы" text="Собрали самые популярные вопросы от наших клиентов" />
      <div class="faq-list">
        <div v-for="(item, i) in faq" :key="item.q" class="faq-item" :class="{ active: openIndex === i }">
          <h3 class="faq-heading">
            <button :id="`faq-q-${i}`" type="button" class="faq-question" :aria-expanded="openIndex === i" :aria-controls="`faq-a-${i}`" @click="toggle(i)">
              <span>{{ item.q }}</span><span class="faq-toggle" aria-hidden="true">+</span>
            </button>
          </h3>
          <div :id="`faq-a-${i}`" class="faq-answer" role="region" :aria-labelledby="`faq-q-${i}`">
            <div class="faq-answer-clip"><div class="faq-answer-inner">{{ item.a }}</div></div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
