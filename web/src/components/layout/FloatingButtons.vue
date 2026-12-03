<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { company } from '@/data/company.js'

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
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" /></svg>
    </a>
    <a :href="company.messengers.viber.href" class="messenger-btn vb" :aria-label="`Viber ${company.messengers.viber.label}`">
      <span class="messenger-tooltip">{{ company.messengers.viber.label }}</span>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.4 0C9.473.028 5.333.344 3.02 2.467 1.302 4.177.696 6.7.633 9.817.57 12.933.488 18.776 6.12 20.36h.003l-.004 2.41s-.037.988.61 1.188c.787.242 1.248-.5 1.995-1.305.408-.44.967-1.083 1.39-1.58 3.727.297 6.61-.546 6.915-.66.702-.253 4.5-1.087 5.14-6.913.664-6.033-.317-9.852-4.127-11.2-.99-.39-5.073-1.35-10.64-1.303z" /></svg>
    </a>
  </div>
  <button type="button" class="back-to-top" :class="{ visible: showTop }" aria-label="Наверх" :tabindex="showTop ? 0 : -1" @click="toTop">↑</button>
</template>
