<template>
  <!-- Общие градиенты и тени для всех иллюстраций. Не display:none — иначе Firefox не применяет градиенты. -->
  <svg class="svg-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="svc-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9fcff" /><stop offset="1" stop-color="#d9efff" /></linearGradient>
      <linearGradient id="svc-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9fdff" /><stop offset=".45" stop-color="#c4d9e9" /><stop offset="1" stop-color="#87a9c4" /></linearGradient>
      <linearGradient id="svc-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#21b9f3" /><stop offset=".48" stop-color="#0879d3" /><stop offset="1" stop-color="#06478f" /></linearGradient>
      <linearGradient id="svc-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbf7ff" /><stop offset="1" stop-color="#5da5d5" /></linearGradient>
      <filter id="svc-shadow" x="-20%" y="-25%" width="145%" height="165%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#235b86" flood-opacity=".18" /></filter>

      <linearGradient id="prj-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7fcff" /><stop offset="1" stop-color="#cce8fb" /></linearGradient>
      <linearGradient id="prj-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff6ff" /><stop offset=".48" stop-color="#8cc4e8" /><stop offset="1" stop-color="#438dc3" /></linearGradient>
      <linearGradient id="prj-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" /><stop offset="1" stop-color="#d2e5f4" /></linearGradient>
      <linearGradient id="prj-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#28b5ee" /><stop offset="1" stop-color="#0754a0" /></linearGradient>
      <filter id="prj-shadow" x="-20%" y="-25%" width="145%" height="165%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#235b86" flood-opacity=".2" /></filter>

      <filter id="spot-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#235b86" flood-opacity=".22" /></filter>
      <clipPath id="spot-clip" clipPathUnits="userSpaceOnUse"><rect x="1" y="1" width="94" height="94" rx="22" /></clipPath>

      <linearGradient id="brand-fan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38c5ff" /><stop offset=".5" stop-color="#0782d8" /><stop offset="1" stop-color="#06458d" /></linearGradient>
      <linearGradient id="brand-shield" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#45c5ff" /><stop offset=".48" stop-color="#0876d1" /><stop offset="1" stop-color="#06458d" /></linearGradient>
      <linearGradient id="brand-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
      <linearGradient id="brand-page" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" /><stop offset="1" stop-color="#dcefff" /></linearGradient>
    </defs>
  </svg>
</template>
