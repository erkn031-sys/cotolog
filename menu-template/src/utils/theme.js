export const BRAND_PRESETS = [
  { name: 'Золото Востока', color: '#e5b363' },
  { name: 'Янтарь', color: '#d98a36' },
  { name: 'Изумруд', color: '#1b6b4f' },
  { name: 'Терракота', color: '#b44a27' },
  { name: 'Вишня', color: '#9f2447' },
  { name: 'Графит', color: '#52525b' },
  { name: 'Океан', color: '#1e6aa8' },
]

function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') return null
  const clean = hex.trim().replace(/^#/, '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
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
  const mode = theme.mode === 'light' ? 'light' : 'dark'
  root.setAttribute('data-theme', mode)

  const rawBrand = theme.brand || ''
  const rgb = hexToRgb(rawBrand)

  if (!rgb) {
    root.style.removeProperty('--brand')
    root.style.removeProperty('--brand-light')
    root.style.removeProperty('--brand-press')
    root.style.removeProperty('--on-brand')
    root.style.removeProperty('--brand-border')
    root.style.removeProperty('--focus')
    root.style.removeProperty('--ring')
    root.style.removeProperty('--tint')
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#0d0907' : '#faf6ef')
    return
  }

  const white = { r: 255, g: 255, b: 255 }
  const black = { r: 0, g: 0, b: 0 }

  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255
  const brandRgb = mode === 'dark' && luminance < 0.25 ? mixRgb(rgb, white, 0.24) : rgb
  const brandLum = (0.299 * brandRgb.r + 0.587 * brandRgb.g + 0.114 * brandRgb.b) / 255
  const lightRgb = mixRgb(brandRgb, white, 0.28)
  const pressRgb = mixRgb(brandRgb, black, 0.2)
  const focusRgb = mode === 'dark' ? mixRgb(brandRgb, white, 0.22) : mixRgb(brandRgb, black, 0.15)
  const tintRgb =
    mode === 'dark'
      ? mixRgb({ r: 26, g: 19, b: 14 }, brandRgb, 0.18)
      : mixRgb({ r: 250, g: 246, b: 239 }, brandRgb, 0.12)

  const brandHex = rgbToHex(brandRgb)
  root.style.setProperty('--brand', brandHex)
  root.style.setProperty('--brand-light', rgbToHex(lightRgb))
  root.style.setProperty('--brand-press', rgbToHex(pressRgb))
  root.style.setProperty('--on-brand', brandLum > 0.54 ? '#1a120a' : '#ffffff')
  root.style.setProperty(
    '--brand-border',
    `rgb(${Math.round(brandRgb.r)} ${Math.round(brandRgb.g)} ${Math.round(brandRgb.b)} / ${mode === 'dark' ? 0.24 : 0.28})`
  )
  root.style.setProperty('--focus', rgbToHex(focusRgb))
  root.style.setProperty(
    '--ring',
    `rgb(${Math.round(focusRgb.r)} ${Math.round(focusRgb.g)} ${Math.round(focusRgb.b)} / ${mode === 'dark' ? 0.26 : 0.2})`
  )
  root.style.setProperty('--tint', rgbToHex(tintRgb))

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#0d0907' : '#faf6ef')
}
