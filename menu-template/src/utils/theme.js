export const BRAND_PRESETS = [
  { name: 'Изумруд', color: '#12402f' },
  { name: 'Графит', color: '#27272a' },
  { name: 'Терракота', color: '#9a3412' },
  { name: 'Вишня', color: '#881337' },
  { name: 'Индиго', color: '#4338ca' },
  { name: 'Океан', color: '#0f4c81' },
  { name: 'Олива', color: '#3f6212' },
]

function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') return null
  const clean = hex.trim().replace(/^#/, '')
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  const num = parseInt(full, 16)
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

function rgbToHex({ r, g, b }) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)))
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  )
}

function mixRgb(a, b, ratio) {
  return {
    r: a.r + (b.r - a.r) * ratio,
    g: a.g + (b.g - a.g) * ratio,
    b: a.b + (b.b - a.b) * ratio,
  }
}

export function applyShopTheme(theme = {}) {
  const root = document.documentElement
  const mode = theme.mode === 'dark' ? 'dark' : 'light'
  root.setAttribute('data-theme', mode)

  const rawBrand = theme.brand || ''
  const rgb = hexToRgb(rawBrand)

  if (!rgb) {
    root.style.removeProperty('--brand')
    root.style.removeProperty('--brand-press')
    root.style.removeProperty('--focus')
    root.style.removeProperty('--ring')
    root.style.removeProperty('--tint')
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#1f6e50' : '#12402f')
    return
  }

  const white = { r: 255, g: 255, b: 255 }
  const black = { r: 0, g: 0, b: 0 }

  // В тёмной теме немного осветляем слишком тёмный фирменный цвет для читаемости
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255
  const brandRgb =
    mode === 'dark' && luminance < 0.25 ? mixRgb(rgb, white, 0.22) : rgb
  const pressRgb = mixRgb(brandRgb, black, 0.22)
  const focusRgb = mode === 'dark' ? mixRgb(brandRgb, white, 0.45) : brandRgb
  const tintRgb =
    mode === 'dark'
      ? mixRgb({ r: 27, g: 36, b: 31 }, brandRgb, 0.24)
      : mixRgb(white, brandRgb, 0.08)

  const brandHex = rgbToHex(brandRgb)
  root.style.setProperty('--brand', brandHex)
  root.style.setProperty('--brand-press', rgbToHex(pressRgb))
  root.style.setProperty('--focus', rgbToHex(focusRgb))
  root.style.setProperty(
    '--ring',
    `rgb(${Math.round(focusRgb.r)} ${Math.round(focusRgb.g)} ${Math.round(focusRgb.b)} / ${mode === 'dark' ? 0.28 : 0.18})`
  )
  root.style.setProperty('--tint', rgbToHex(tintRgb))

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', brandHex)
}
