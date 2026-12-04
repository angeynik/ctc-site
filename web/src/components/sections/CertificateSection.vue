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
              <rect x="9" y="17" width="70" height="48" rx="4" fill="url(#brand-page)" stroke="#fff" stroke-width="2.5" />
              <rect x="14.5" y="22.5" width="59" height="37" rx="2" fill="none" stroke="#0876d1" stroke-width="1.4" opacity=".45" />
              <path d="M22 31H52" stroke="#0876d1" stroke-width="3.2" stroke-linecap="round" />
              <path d="M22 39H44M22 46H38" stroke="#0876d1" stroke-width="2.4" stroke-linecap="round" opacity=".7" />
              <path d="M53 61 49 78l5.5-3.5L57.5 80 60.5 64Z" fill="#5dcfff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" />
              <path d="M67 61 71 78l-5.5-3.5L62.5 80 59.5 64Z" fill="#5dcfff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" />
              <circle cx="60" cy="55" r="12" fill="#0a86d4" stroke="#fff" stroke-width="2.2" />
              <circle cx="60" cy="55" r="8" fill="none" stroke="#fff" stroke-width="1.3" opacity=".8" />
              <path d="m55.5 55 3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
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
