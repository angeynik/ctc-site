<script setup>
import { onMounted, watch } from 'vue'
import { company } from '@/data/company.js'
import { privacyPolicy as policy, operator } from '@/data/privacy.js'
import BaseModal from '@/components/ui/BaseModal.vue'

const open = defineModel({ type: Boolean, default: false })

// Прямая ссылка на политику: ctc-klimat.by/#privacy открывает это окно.
onMounted(() => {
  if (location.hash === '#privacy') open.value = true
  window.addEventListener('hashchange', () => { if (location.hash === '#privacy') open.value = true })
})
watch(open, (v) => {
  if (!v && location.hash === '#privacy') history.replaceState(null, '', location.pathname + location.search)
})
</script>

<template>
  <!-- Текст политики — src/data/privacy.js. Перед публикацией изменений его проверяет юрист. -->
  <BaseModal v-model:open="open" icon="privacy" wide>
    <template #default="{ titleId }">
      <h2 :id="titleId">{{ policy.title }}</h2>
      <p class="modal-subtitle">По состоянию на {{ policy.asOf }}</p>

      <section v-for="s in policy.sections" :key="s.h" class="policy-section">
        <h3>{{ s.h }}</h3>
        <p v-for="(p, i) in s.items" :key="i" v-html="p"></p>

        <dl v-if="s.operator" class="policy-operator">
          <div><dt>Оператор</dt><dd>{{ operator.fullName }}</dd></div>
          <div><dt>УНП</dt><dd>{{ operator.unp }}</dd></div>
          <div><dt>Место нахождения</dt><dd>{{ operator.address }}</dd></div>
          <div><dt>Сайт</dt><dd>https://{{ company.domain }}</dd></div>
          <div><dt>Email</dt><dd><a :href="`mailto:${company.email}`">{{ company.email }}</a></dd></div>
          <div><dt>Телефон</dt><dd><a :href="company.phones[0].href">{{ company.phones[0].display }}</a></dd></div>
        </dl>

        <div v-if="s.table" class="policy-table-wrap">
          <table class="policy-table">
            <thead>
              <tr><th>Цель обработки</th><th>Субъекты</th><th>Персональные данные</th><th>Правовое основание</th><th>Срок хранения</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in s.table" :key="row.purpose">
                <td data-label="Цель">{{ row.purpose }}</td>
                <td data-label="Субъекты">{{ row.subjects }}</td>
                <td data-label="Данные">{{ row.data }}</td>
                <td data-label="Основание">{{ row.basis }}</td>
                <td data-label="Срок">{{ row.term }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul v-if="s.rights" class="modal-list">
          <li v-for="(r, i) in s.rights" :key="i" v-html="r"></li>
        </ul>
      </section>
    </template>
  </BaseModal>
</template>
