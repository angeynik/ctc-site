<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { company } from '@/data/company.js'
import MessengerIcon from '@/components/ui/MessengerIcon.vue'

const showTop = ref(false)
function onScroll() { showTop.value = window.scrollY > 400 }
onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); onScroll() })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
function toTop() { window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>

<template>
  <div class="messengers">
    <a :href="company.messengers.telegram.href" target="_blank" rel="noopener" class="messenger-btn tg" :aria-label="`Telegram ${company.messengers.telegram.label}`">
      <span class="messenger-tooltip">{{ company.messengers.telegram.label }}</span>
      <MessengerIcon name="telegram" />
    </a>
    <a :href="company.messengers.viber.href" class="messenger-btn vb" :aria-label="`Viber ${company.messengers.viber.label}`">
      <span class="messenger-tooltip">{{ company.messengers.viber.label }}</span>
      <MessengerIcon name="viber" />
    </a>
  </div>
  <button type="button" class="back-to-top" :class="{ visible: showTop }" aria-label="Наверх" :tabindex="showTop ? 0 : -1" @click="toTop">↑</button>
</template>
