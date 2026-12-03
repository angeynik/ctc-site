<script setup>
import { computed } from 'vue'
import { illustrations } from '@/data/illustrations.js'

const props = defineProps({
  name: { type: String, required: true },
  label: { type: String, default: '' },
})
const art = computed(() => illustrations[props.name])
</script>

<template>
  <div class="art" :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'">
    <svg v-if="art" :viewBox="art.viewBox" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice" v-html="art.body"></svg>
  </div>
</template>
