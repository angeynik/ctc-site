<script setup>
import { company } from '@/data/company.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import SpotIcon from '@/components/ui/SpotIcon.vue'
</script>

<template>
  <section id="certificates" class="certificates">
    <div class="container">
      <SectionHeader tag="ПОДТВЕРЖДЁННАЯ КВАЛИФИКАЦИЯ" title="Аттестат аккредитации испытательной лаборатории" text="Наша лаборатория аккредитована на соответствие требованиям ГОСТ ISO/IEC 17025-2019" />
      <div class="cert-single">
        <div class="cert-card">
          <SpotIcon class="cert-badge" name="accreditation" />
          <h3>Аттестат аккредитации</h3>
          <p>Испытательная лаборатория {{ company.legalName }} аккредитована на соответствие требованиям ГОСТ ISO/IEC 17025-2019. Компетентность подтверждена в области аэродинамических измерений вентиляционных систем.</p>
          <a :href="company.bscaRegistry" target="_blank" rel="noopener" class="cert-link-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
            Посмотреть в реестре BSCA
          </a>
          <p class="cert-hint">Официальный реестр аккредитованных лабораторий Республики Беларусь</p>
        </div>
      </div>
    </div>
  </section>
</template>
