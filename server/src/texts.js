// Тексты бота. Разметка — Telegram HTML (https://core.telegram.org/bots/api#html-style).

export function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export const company = {
  name: 'СООО «СТС-КЛИМАТ»',
  phones: ['+375 (17) 221-10-01', '+375 (29) 606-07-84'],
  email: 'info@ctc-klimat.by',
  address: 'г. Минск, ул. Пинская, 35, каб. 314',
  hours: 'Пн–Пт 9:00–18:00',
}

export function greeting(firstName) {
  const hello = firstName ? `Здравствуйте, ${escapeHtml(firstName)}!` : 'Здравствуйте!'
  return [
    `${hello} 👋`,
    '',
    `Это бот компании <b>${company.name}</b>. С 2003 года мы занимаемся вентиляцией и кондиционированием в Минске и по всей Беларуси (опыт команды — с 1993 года):`,
    '• проектирование, монтаж и пусконаладка;',
    '• аэродинамические испытания — собственная аккредитованная лаборатория (ГОСТ ISO/IEC 17025-2019);',
    '• испытания противодымной защиты;',
    '• автоматизация зданий и сервисное обслуживание.',
    '',
    'Более 800 сданных объектов. Выезд специалиста и расчёт стоимости — бесплатно.',
    '',
    `📞 ${company.phones.join(', ')}`,
    `✉️ ${company.email}`,
    `📍 ${company.address} · ${company.hours}`,
  ].join('\n')
}

export function greetingKeyboard(siteUrl) {
  return {
    inline_keyboard: [
      [{ text: '📝 Оставить заявку', url: `${siteUrl}/#form` }],
      [{ text: '🌐 Сайт компании', url: `${siteUrl}/` }],
    ],
  }
}

export function fallbackReply() {
  return [
    'Спасибо за сообщение! Пока я передаю менеджерам только заявки с сайта.',
    `Чтобы быстро получить ответ, позвоните: ${company.phones.join(', ')} — или оставьте заявку на сайте.`,
  ].join('\n')
}

const dateFmt = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Minsk', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
})

export function leadMessage(lead) {
  const lines = [
    '🆕 <b>Заявка с сайта</b>',
    '',
    `👤 ${escapeHtml(lead.name)}`,
  ]
  if (lead.phone) lines.push(`📞 ${escapeHtml(lead.phone)}`)
  if (lead.email) lines.push(`✉️ ${escapeHtml(lead.email)}`)
  if (lead.topic) lines.push(`📌 Тема: ${escapeHtml(lead.topic)}`)
  if (lead.message) lines.push('', `💬 ${escapeHtml(lead.message)}`)
  lines.push('', `🕒 ${dateFmt.format(new Date(lead.createdAt))} · #${lead.id.slice(0, 8)}`)
  return lines.join('\n')
}
