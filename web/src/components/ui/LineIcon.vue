<script setup>
import { computed } from 'vue'
import { lineIcons } from '@/data/illustrations.js'

const props = defineProps({
  name: { type: String, required: true },
  strokeWidth: { type: [Number, String], default: 2.5 },
})
const icon = computed(() => lineIcons[props.name])
</script>

<template>
  <svg v-if="icon" :viewBox="icon.viewBox" fill="none" stroke="white" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" v-html="icon.body"></svg>
</template>
