<script setup>
import { ref, watch, onBeforeUnmount, useId } from 'vue'
import { lockScroll, unlockScroll } from '@/composables/useScrollLock.js'
import SpotIcon from '@/components/ui/SpotIcon.vue'

// Модальное окно на <dialog>: ловушка фокуса, Escape, возврат фокуса и inert-фон — средствами браузера.
const props = defineProps({
  open: { type: Boolean, default: false },
  icon: { type: String, default: '' }, // имя иконки из spotIcons
  wide: { type: Boolean, default: false },
})
const emit = defineEmits(['update:open'])

const dialog = ref(null)
const titleId = useId()
let locked = false

watch(() => props.open, (value) => {
  const el = dialog.value
  if (!el) return
  if (value && !el.open) {
    el.showModal()
    el.scrollTop = 0
    if (!locked) { lockScroll(); locked = true }
  } else if (!value && el.open) {
    el.close()
  }
})

function onClose() {
  if (locked) { unlockScroll(); locked = false }
  emit('update:open', false)
}
function close() {
  dialog.value?.close()
}
function onClick(e) {
  // Клик по подложке (::backdrop) приходит на сам <dialog>.
  if (e.target === dialog.value) close()
}
onBeforeUnmount(() => { if (locked) unlockScroll() })

defineExpose({ close })
</script>

<template>
  <dialog ref="dialog" class="modal" :class="{ 'modal-wide': wide }" :aria-labelledby="titleId" @close="onClose" @click="onClick">
    <div class="modal-header">
      <SpotIcon v-if="icon" class="modal-icon" :name="icon" />
      <button type="button" class="modal-close" aria-label="Закрыть окно" @click="close">✕</button>
    </div>
    <div class="modal-body">
      <slot :title-id="titleId" :close="close" />
    </div>
  </dialog>
</template>
