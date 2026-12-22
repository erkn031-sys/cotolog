import React from 'react'

export function ChefBrandIcon({ className = 'w-11 h-11' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Поварской колпак */}
      <path
        d="M19 37V31.5C13.5 30.8 10 26.7 10 21.8C10 16.5 14.3 12.6 19.6 13C21.8 8.7 26.5 6 32 6C37.5 6 42.2 8.7 44.4 13C49.7 12.6 54 16.5 54 21.8C54 26.7 50.5 30.8 45 31.5V37"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Нижний край колпака + основание */}
      <path
        d="M17 37.5C17 44.2 22.8 50.5 32 52.5C41.2 50.5 47 44.2 47 37.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Вилка слева */}
      <path
        d="M23.5 29V36M26 29V36M28.5 29V36M26 36V48.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Ложка справа */}
      <ellipse cx="38" cy="33" rx="3" ry="4.2" stroke="currentColor" strokeWidth="1.9" />
      <path d="M38 37.2V48.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      {/* Центральный орнамент-капля */}
      <path
        d="M32 33.5C32 33.5 34.4 36.2 34.4 38.2C34.4 39.5 33.3 40.6 32 40.6C30.7 40.6 29.6 39.5 29.6 38.2C29.6 36.2 32 33.5 32 33.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  )
}

export function WhatsAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 20.17C10.57 20.17 9.12 19.77 7.85 19.02L7.55 18.84L4.43 19.66L5.26 16.62L5.06 16.31C4.24 14.99 3.8 13.47 3.8 11.91C3.8 7.37 7.5 3.67 12.05 3.67C14.25 3.67 16.32 4.53 17.87 6.09C19.43 7.64 20.28 9.71 20.28 11.92C20.28 16.46 16.58 20.17 12.05 20.17ZM16.57 14C16.32 13.88 15.1 13.28 14.87 13.19C14.65 13.11 14.48 13.07 14.32 13.32C14.15 13.57 13.68 14.13 13.53 14.29C13.39 14.46 13.24 14.48 12.99 14.36C12.74 14.23 11.94 13.97 11 13.13C10.26 12.47 9.77 11.66 9.62 11.41C9.48 11.16 9.6 11.03 9.73 10.9C9.84 10.79 9.98 10.61 10.1 10.47C10.23 10.32 10.27 10.22 10.35 10.05C10.44 9.89 10.39 9.74 10.33 9.62C10.27 9.49 9.77 8.27 9.57 7.77C9.37 7.29 9.16 7.35 9.01 7.34C8.87 7.34 8.7 7.33 8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.64 7.89 7 8.49 7 9.71C7 10.93 7.89 12.11 8.01 12.27C8.14 12.44 9.77 14.95 12.26 16.03C12.85 16.29 13.32 16.44 13.68 16.55C14.27 16.74 14.81 16.71 15.24 16.65C15.72 16.58 16.71 16.05 16.92 15.47C17.13 14.89 17.13 14.4 17.07 14.29C17.01 14.19 16.82 14.13 16.57 14Z" />
    </svg>
  )
}

export function ClocheIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 18h18" />
      <path d="M5 18a7 7 0 0 1 14 0" />
      <path d="M12 11V8.5" />
      <circle cx="12" cy="7.2" r="1.2" />
    </svg>
  )
}

export function BrushUnderline({ className = 'w-44 h-3' }) {
  return (
    <svg viewBox="0 0 220 14" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 10.5C58 5.2 144 3.4 217 4.8"
        stroke="url(#brushGold)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="brushGold" x1="3" y1="7" x2="217" y2="7" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--brand-light)" />
          <stop offset="0.65" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand)" stopOpacity="0.35" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function CategoryIcon({ name = '', className = 'w-7 h-7' }) {
  const key = name.toLowerCase()

  // Все меню — чаша с палочками/ложкой
  if (key.includes('все')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M6 16.5h20a10 10 0 0 1-20 0Z" />
        <path d="M11 26h10" />
        <path d="M11 16.5c.8-2.8 3-4.3 5-4.3s4.2 1.5 5 4.3" />
        <path d="M17.5 12.2 22 6" />
        <path d="M13 8.5c0-1 .7-1.6.7-2.5" />
        <path d="M16.5 7.8c0-.9.6-1.4.6-2.2" />
      </svg>
    )
  }

  // Плов — казан/ляган с горкой риса
  if (key.includes('плов') || key.includes('рис') || key.includes('горяч')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M5.5 17.5h21a10.5 10.5 0 0 1-21 0Z" />
        <path d="M8 17.5c1.2-3.7 4.2-6 8-6s6.8 2.3 8 6" />
        <circle cx="13.5" cy="14.5" r="0.8" fill="currentColor" />
        <circle cx="16.5" cy="13.4" r="0.8" fill="currentColor" />
        <circle cx="19" cy="15" r="0.8" fill="currentColor" />
        <path d="M11 26.5h10" />
      </svg>
    )
  }

  // Манты — защипнутые манты на тарелке
  if (key.includes('мант') || key.includes('хинкал') || key.includes('пельм') || key.includes('выпеч')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M5 23.5h22" />
        <path d="M7.5 23.5c0-5 3.2-9 8.5-9s8.5 4 8.5 9" />
        <path d="M13 15.2c1-2.5 5-2.5 6 0" />
        <path d="M16 14.5v5.5" />
        <path d="M12.2 16.4c.4 1.6 1 3 1.7 4" />
        <path d="M19.8 16.4c-.4 1.6-1 3-1.7 4" />
      </svg>
    )
  }

  // Шашлык — шампур с кусочками мяса по диагонали
  if (key.includes('шашл') || key.includes('гриль') || key.includes('мангал') || key.includes('мяс')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M6 26 26 6" />
        <rect x="8.8" y="16.5" width="5.5" height="4.8" rx="1.6" transform="rotate(-45 8.8 16.5)" fill="var(--card)" />
        <rect x="13.8" y="11.5" width="5.5" height="4.8" rx="1.6" transform="rotate(-45 13.8 11.5)" fill="var(--card)" />
        <rect x="18.8" y="6.5" width="5.5" height="4.8" rx="1.6" transform="rotate(-45 18.8 6.5)" fill="var(--card)" />
      </svg>
    )
  }

  // Комбо / Сеты — подарочная коробка
  if (key.includes('комбо') || key.includes('сет') || key.includes('акц')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="6.5" y="13" width="19" height="4.2" rx="1.2" />
        <path d="M8.5 17.2v8.3a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-8.3" />
        <path d="M16 13v14" />
        <path d="M16 13h-3.8a2.4 2.4 0 1 1 0-4.8C14.8 8.2 16 13 16 13Z" />
        <path d="M16 13h3.8a2.4 2.4 0 1 0 0-4.8C17.2 8.2 16 13 16 13Z" />
      </svg>
    )
  }

  // Пицца — кусочек пиццы
  if (key.includes('пицц')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M16 5.5 25.5 24c-6 2.5-13 2.5-19 0L16 5.5Z" />
        <path d="M8.2 20.8c4.8 1.8 10.8 1.8 15.6 0" />
        <circle cx="15" cy="14" r="1.2" />
        <circle cx="18.6" cy="18" r="1.2" />
        <circle cx="13.2" cy="18.5" r="1" />
      </svg>
    )
  }

  // Напитки / Чай
  if (key.includes('напит') || key.includes('чай') || key.includes('кофе') || key.includes('бар')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M7 13h13v7a5.5 5.5 0 0 1-5.5 5.5h-2A5.5 5.5 0 0 1 7 20v-7Z" />
        <path d="M20 14.5h2.2a2.8 2.8 0 0 1 0 5.6H20" />
        <path d="M11 9.5c0-1 .8-1.4.8-2.3" />
        <path d="M15.5 9.5c0-1 .8-1.4.8-2.3" />
      </svg>
    )
  }

  // Суши / Роллы
  if (key.includes('суши') || key.includes('ролл')) {
    return (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <ellipse cx="16" cy="14" rx="9" ry="4.5" />
        <path d="M7 14v5.5c0 2.5 4 4.5 9 4.5s9-2 9-4.5V14" />
        <ellipse cx="16" cy="14" rx="3.2" ry="1.5" />
      </svg>
    )
  }

  // Универсальная иконка для любых кастомных категорий
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 23h22" />
      <path d="M7.5 23a8.5 8.5 0 0 1 17 0" />
      <path d="M16 14.5V12" />
      <circle cx="16" cy="10.5" r="1.5" />
    </svg>
  )
}

export function GiftBoxArt({ className = 'w-16 h-16' }) {
  return (
    <svg viewBox="0 0 88 88" fill="none" className={className} aria-hidden="true">
      {/* Искры вокруг подарка */}
      <path d="M14 48l1.6 4.4L20 54l-4.4 1.6L14 60l-1.6-4.4L8 54l4.4-1.6L14 48Z" fill="#f7d894" />
      <path d="M8 31l1 2.5L11.5 34.5 9 35.5 8 38l-1-2.5L4.5 34.5 7 33.5 8 31Z" fill="#e5b363" opacity="0.8" />
      <path d="M80 42l1.2 3.2L84.4 46.4 81.2 47.6 80 50.8l-1.2-3.2-3.2-1.2 3.2-1.2L80 42Z" fill="#f7d894" />
      {/* Тень */}
      <ellipse cx="47" cy="76" rx="24" ry="5" fill="#000" fillOpacity="0.45" />
      {/* Основание коробки (передняя и боковая грани) */}
      <path d="M24 38h28v33a3 3 0 0 1-3 3H27a3 3 0 0 1-3-3V38Z" fill="url(#giftFront)" />
      <path d="M52 38l18-5v32a3 3 0 0 1-2.2 2.9L52 74V38Z" fill="url(#giftSide)" />
      {/* Лента на коробке */}
      <rect x="34.5" y="38" width="7.5" height="36" fill="url(#ribbonVert)" />
      <path d="M58.5 36.2l6.2-1.7V70l-6.2 1.8V36.2Z" fill="#f8db98" opacity="0.9" />
      {/* Крышка */}
      <path d="M21 31a3 3 0 0 1 3-3h30l18-4.5a2 2 0 0 1 2.5 1.9V32a2.5 2.5 0 0 1-1.9 2.4L53 40H23.5a2.5 2.5 0 0 1-2.5-2.5V31Z" fill="url(#giftLid)" />
      <path d="M21 31.5h32L74.5 26" stroke="#fff3d1" strokeOpacity="0.5" strokeWidth="1.2" />
      {/* Бант */}
      <path
        d="M46 28c-6.5-10-18-8-16.5-1.5C31 32 41 29.5 46 28Z"
        fill="url(#bowLeft)"
        stroke="#fff3d1"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <path
        d="M47 28c4-11 16.5-10.5 16.5-3.5 0 5.5-11 4.8-16.5 3.5Z"
        fill="url(#bowRight)"
        stroke="#fff3d1"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <circle cx="46.5" cy="27.5" r="4.2" fill="#f8dc99" />
      <defs>
        <linearGradient id="giftFront" x1="24" y1="38" x2="52" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e8b865" />
          <stop offset="1" stopColor="#a76e24" />
        </linearGradient>
        <linearGradient id="giftSide" x1="52" y1="33" x2="70" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c78d39" />
          <stop offset="1" stopColor="#7c4f15" />
        </linearGradient>
        <linearGradient id="giftLid" x1="21" y1="24" x2="74" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f5d388" />
          <stop offset="0.55" stopColor="#d99f45" />
          <stop offset="1" stopColor="#b27829" />
        </linearGradient>
        <linearGradient id="ribbonVert" x1="34.5" y1="38" x2="42" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff0c7" />
          <stop offset="1" stopColor="#d89d42" />
        </linearGradient>
        <linearGradient id="bowLeft" x1="29" y1="18" x2="46" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff1cb" />
          <stop offset="1" stopColor="#d3963c" />
        </linearGradient>
        <linearGradient id="bowRight" x1="47" y1="18" x2="64" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fae09e" />
          <stop offset="1" stopColor="#bf822b" />
        </linearGradient>
      </defs>
    </svg>
  )
}
