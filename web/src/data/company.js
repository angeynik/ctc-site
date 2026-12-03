// Единый источник контактов и реквизитов: шапка, меню, контакты, подвал, JSON-LD.
export const company = {
  legalName: 'СООО «СТС-КЛИМАТ»',
  brand: 'СТС-КЛИМАТ',
  tagline: 'ВЕНТИЛЯЦИЯ И КОНДИЦИОНИРОВАНИЕ',
  domain: 'ctc-klimat.by',
  foundingDate: '2003-12-24',
  foundedYear: 2003,
  experienceSince: 1993,
  phones: [
    { href: 'tel:+375172211001', display: '+375 (17) 221-10-01', e164: '+375172211001' },
    { href: 'tel:+375296060784', display: '+375 (29) 606-07-84', e164: '+375296060784' },
  ],
  email: 'info@ctc-klimat.by',
  address: {
    street: 'ул. Пинская, 35, каб. 314',
    city: 'Минск',
    country: 'BY',
    full: 'г. Минск, ул. Пинская, 35, каб. 314',
    // Поиск адреса на Яндекс Картах (без кабинета — по нему геокодер не ищет).
    mapUrl: 'https://yandex.by/maps/?text=' + encodeURIComponent('Минск, улица Пинская, 35'),
  },
  hours: [
    { days: 'Пн–Пт', time: '9:00 – 18:00' },
    { days: 'Сб–Вс', time: 'по договорённости' },
  ],
  messengers: {
    telegram: { href: 'https://t.me/ventlab_by', label: '@ventlab_by' },
    viber: { href: 'viber://chat?number=%2B375296060784', label: '+375 (29) 606-07-84' },
  },
  bscaRegistry: 'https://bsca.by/ru/registry-testlab/view?id=4122',
}

export const navLinks = [
  { href: '#services', label: 'Услуги' },
  { href: '#portfolio', label: 'Объекты' },
  { href: '#about', label: 'О компании' },
  { href: '#lab', label: 'Лаборатория', mobileOnly: true },
  { href: '#how-work', label: 'Как работаем' },
  { href: '#guarantees', label: 'Гарантии', mobileOnly: true },
  { href: '#faq', label: 'FAQ' },
  { href: '#contacts', label: 'Контакты' },
]
