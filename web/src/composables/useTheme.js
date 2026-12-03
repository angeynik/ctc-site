import { ref } from 'vue'

// Начальная тема выставляется инлайн-скриптом в index.html до отрисовки;
// здесь только синхронизируем состояние и сохраняем выбор.
const isDark = ref(false)

function readStored() {
  try { return localStorage.getItem('theme') } catch { return null }
}
function store(value) {
  try { localStorage.setItem('theme', value) } catch { /* хранилище недоступно — тема действует до перезагрузки */ }
}

export function useTheme() {
  function sync() {
    isDark.value = document.documentElement.getAttribute('data-theme') === 'dark'
  }
  function toggle() {
    isDark.value = !isDark.value
    if (isDark.value) document.documentElement.setAttribute('data-theme', 'dark')
    else document.documentElement.removeAttribute('data-theme')
    store(isDark.value ? 'dark' : 'light')
  }
  return { isDark, sync, toggle, readStored }
}
