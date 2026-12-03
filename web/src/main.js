import { ViteSSG } from 'vite-ssg/single-page'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/inter/800.css'
import './styles/main.css'
import App from './App.vue'

// Страница пререндерится в статический HTML при сборке (npm run build) и «оживает» в браузере.
export const createApp = ViteSSG(App)
