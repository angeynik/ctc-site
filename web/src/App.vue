<script setup>
import { ref } from 'vue'
import { useHead } from '@unhead/vue'
import { company } from '@/data/company.js'
import { faq } from '@/data/content.js'

import SvgDefs from '@/components/ui/SvgDefs.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import MobileMenu from '@/components/layout/MobileMenu.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import FloatingButtons from '@/components/layout/FloatingButtons.vue'
import HeroSection from '@/components/sections/HeroSection.vue'
import FeaturesSection from '@/components/sections/FeaturesSection.vue'
import ServicesSection from '@/components/sections/ServicesSection.vue'
import PortfolioSection from '@/components/sections/PortfolioSection.vue'
import CtaBanner from '@/components/sections/CtaBanner.vue'
import AboutSection from '@/components/sections/AboutSection.vue'
import LabSection from '@/components/sections/LabSection.vue'
import TeamSection from '@/components/sections/TeamSection.vue'
import StepsSection from '@/components/sections/StepsSection.vue'
import GuaranteesSection from '@/components/sections/GuaranteesSection.vue'
import CertificateSection from '@/components/sections/CertificateSection.vue'
import FaqSection from '@/components/sections/FaqSection.vue'
import LeadFormSection from '@/components/sections/LeadFormSection.vue'
import ClientsSection from '@/components/sections/ClientsSection.vue'
import ServiceModals from '@/components/sections/ServiceModals.vue'
import PrivacyModal from '@/components/sections/PrivacyModal.vue'

const menuOpen = ref(false)
const activeService = ref('')
const privacyOpen = ref(false)

const siteUrl = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '')

// Структурированные данные строятся из тех же данных, что и страница.
useHead({
  // Без этого @unhead при пререндере подставляет свои значения по умолчанию: lang="en" и короткий viewport.
  htmlAttrs: { lang: 'ru' },
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1.0, viewport-fit=cover' },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: company.legalName,
        url: siteUrl ? siteUrl + '/' : undefined,
        telephone: company.phones.map((p) => p.e164),
        email: company.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: company.address.street,
          addressLocality: company.address.city,
          addressCountry: company.address.country,
        },
        openingHours: 'Mo-Fr 09:00-18:00',
        foundingDate: company.foundingDate,
        areaServed: 'BY',
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }),
    },
  ],
})
</script>

<template>
  <SvgDefs />
  <a class="skip-link" href="#main">Перейти к содержимому</a>
  <AppHeader :menu-open="menuOpen" @toggle-menu="menuOpen = !menuOpen" />
  <MobileMenu :open="menuOpen" @close="menuOpen = false" />
  <main id="main">
    <HeroSection />
    <FeaturesSection />
    <ServicesSection @open="activeService = $event" />
    <PortfolioSection />
    <CtaBanner />
    <AboutSection />
    <LabSection />
    <TeamSection />
    <StepsSection />
    <GuaranteesSection />
    <CertificateSection />
    <!-- Блок «Что мы делаем в каждом помещении» (SchemeSection) скрыт по решению заказчика. -->
    <FaqSection />
    <LeadFormSection @privacy="privacyOpen = true" />
    <ClientsSection />
  </main>
  <AppFooter @privacy="privacyOpen = true" />
  <FloatingButtons />
  <ServiceModals v-model="activeService" />
  <PrivacyModal v-model="privacyOpen" />
</template>
