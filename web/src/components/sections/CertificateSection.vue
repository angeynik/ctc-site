<script setup>
import { company } from '@/data/company.js'
import SectionHeader from '@/components/ui/SectionHeader.vue'
</script>

<template>
  <section id="certificates" class="certificates">
    <div class="container">
      <SectionHeader tag="ПОДТВЕРЖДЁННАЯ КВАЛИФИКАЦИЯ" title="Аттестат аккредитации испытательной лаборатории" text="Наша лаборатория аккредитована на соответствие требованиям ГОСТ ISO/IEC 17025-2019" />
      <div class="cert-single">
        <div class="cert-card">
          <div class="cert-badge" aria-hidden="true">
            <svg viewBox="0 0 88 88" width="64" height="64" focusable="false">
              <path d="M24 11H53L67 25V65Q67 70 62 70H24Q19 70 19 65V16Q19 11 24 11Z" fill="url(#brand-page)" stroke="#fff" stroke-width="2.5" />
              <path d="M53 11V25H67" fill="#b9e4ff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" />
              <path d="M29 34H56M29 42H56M29 50H48" stroke="#0876d1" stroke-width="3" stroke-linecap="round" />
              <circle cx="54" cy="61" r="11" fill="#0a86d4" stroke="#fff" stroke-width="2" /><path d="m48 61 4 4 8-9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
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
