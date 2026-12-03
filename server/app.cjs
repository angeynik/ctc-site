// Стартовый файл для хостинга с Phusion Passenger (панель «Node.js-приложение»).
// Passenger подключает файл через require(); основной код — ES-модуль с top-level await,
// поэтому загружаем его динамическим import().
import('./src/index.js').catch((err) => {
  console.error(err)
  process.exit(1)
})
