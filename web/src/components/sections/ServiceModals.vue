<script setup>
import { computed } from 'vue'
import { services } from '@/data/services.js'
import { goToForm } from '@/composables/useLeadTopic.js'
import BaseModal from '@/components/ui/BaseModal.vue'

// Одно окно на все услуги: содержимое подставляется по id.
const model = defineModel({ type: String, default: '' })
const service = computed(() => services.find((s) => s.id === model.value))
const open = computed({
  get: () => !!service.value,
  set: (v) => { if (!v) model.value = '' },
})

function requestFrom(close) {
  const topic = service.value?.title || ''
  close()
  // Даём окну закрыться и вернуть фокус, затем прокручиваем к форме.
  setTimeout(() => goToForm(topic), 50)
}
</script>

<template>
  <BaseModal v-model:open="open" :icon="service?.icon">
    <template v-if="service" #default="{ titleId, close }">
      <h2 :id="titleId">{{ service.modal.title }}</h2>
      <p class="modal-subtitle">{{ service.modal.subtitle }}</p>
      <template v-for="(b, i) in service.modal.blocks" :key="i">
        <h3 v-if="b.h">{{ b.h }}</h3>
        <p v-else-if="b.p" v-html="b.p"></p>
        <ul v-else-if="b.list" class="modal-list">
          <li v-for="(li, j) in b.list" :key="j" v-html="li"></li>
        </ul>
        <div v-else-if="b.standards" class="modal-standards">
          <h4>📋 Нормативная база</h4>
          <p v-html="b.standards.intro"></p>
          <ul v-if="b.standards.items"><li v-for="(li, j) in b.standards.items" :key="j" v-html="li"></li></ul>
          <p v-if="b.standards.outro" v-html="b.standards.outro"></p>
        </div>
      </template>
      <div class="modal-cta">
        <div class="modal-cta-text">{{ service.modal.cta.title }}<span>{{ service.modal.cta.text }}</span></div>
        <button type="button" class="btn btn-primary" @click="requestFrom(close)">Оставить заявку</button>
      </div>
    </template>
  </BaseModal>
</template>
