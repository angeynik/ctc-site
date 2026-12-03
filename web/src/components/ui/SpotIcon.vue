<script setup>
import { computed } from 'vue'
import { spotIcons } from '@/data/illustrations.js'

// Крупная иконка в стиле иллюстраций «Наших услуг»: светлая плашка, волна, сталь и синий градиент.
const props = defineProps({ name: { type: String, required: true } })
const body = computed(() => spotIcons[props.name] || '')
</script>

<template>
  <svg class="spot-icon" viewBox="0 0 96 96" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="94" height="94" rx="22" fill="url(#svc-bg)" stroke="#c4e2f7" stroke-width="2" />
    <g clip-path="url(#spot-clip)">
      <path d="M0 22H96M0 48H96M0 74H96M22 0V96M48 0V96M74 0V96" stroke="#b4d4ee" stroke-width="1" opacity=".35" />
      <path d="M0 80C18 74 36 86 56 80S82 74 96 79V96H0Z" fill="#b9d9f1" opacity=".45" />
    </g>
    <g v-html="body"></g>
  </svg>
</template>
