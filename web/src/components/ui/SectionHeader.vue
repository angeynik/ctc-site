<script setup>
defineProps({
  tag: { type: String, required: true },
  title: { type: String, required: true },
  text: { type: String, default: '' },
})
</script>

<template>
  <div class="section-header">
    <span class="section-tag">{{ tag }}</span>
    <h2>{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
  </div>
</template>
