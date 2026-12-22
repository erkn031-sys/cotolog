import { useCallback, useEffect, useRef, useState } from 'react'
import { shops as defaultShops, defaultShopId as builtinDefaultShopId } from '../data/shops'
import { slugifyId } from '../utils/format'

const STORAGE_KEY = 'menu_template_shops_v3'
const PIN_STORAGE_KEY = 'menu_template_admin_pin_v1'
export const DEFAULT_ADMIN_PIN = '1234'

function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function normalizeShop(id, shop) {
  return {
    id,
    name: shop.name || 'Новое заведение',
    tagline: shop.tagline || '',
    heroTitle: shop.heroTitle || '',
    heroHighlight: shop.heroHighlight || '',
    heroSubtitle: shop.heroSubtitle || '',
    heroSubnote: shop.heroSubnote || '',
    heroImage: shop.heroImage || '',
    bonusTitle: shop.bonusTitle || '',
    bonusSubtitle: shop.bonusSubtitle || '',
    footerQuote: shop.footerQuote || '',
    deliveryArea: shop.deliveryArea || '',
    workingHours: shop.workingHours || '',
    address: shop.address || '',
    whatsapp: shop.whatsapp || '',
    theme: {
      mode: shop.theme?.mode === 'light' ? 'light' : 'dark',
      brand: shop.theme?.brand || shop.theme?.accent || '#ebc083',
    },
    currency: shop.currency || '₸',
    deliveryFee: Number(shop.deliveryFee ?? 0),
    freeDeliveryFrom: Number(shop.freeDeliveryFrom ?? 0),
    minOrder: Number(shop.minOrder ?? 0),
    categories: Array.isArray(shop.categories) ? [...shop.categories] : [],
    items: Array.isArray(shop.items)
      ? shop.items.map((item) => ({
          id: String(item.id),
          category: item.category || (shop.categories?.[0] ?? 'Меню'),
          name: item.name || 'Без названия',
          subtitle: item.subtitle || '',
          description: item.description || '',
          weight: item.weight || '',
          price: Number(item.price ?? 0),
          oldPrice: item.oldPrice ? Number(item.oldPrice) : null,
          image: item.image || '',
          badge: item.badge || null,
          available: item.available !== false,
        }))
      : [],
  }
}

function normalizeState(raw) {
  const sourceShops =
    raw?.shops && typeof raw.shops === 'object' && Object.keys(raw.shops).length > 0
      ? raw.shops
      : defaultShops
  const normalizedShops = {}
  for (const [id, shop] of Object.entries(sourceShops)) {
    normalizedShops[id] = normalizeShop(id, shop)
  }
  const firstId = Object.keys(normalizedShops)[0]
  const defId = normalizedShops[raw?.defaultShopId]
    ? raw.defaultShopId
    : normalizedShops[builtinDefaultShopId]
      ? builtinDefaultShopId
      : firstId
  return { shops: normalizedShops, defaultShopId: defId }
}

function loadCachedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return normalizeState({ shops: clone(defaultShops), defaultShopId: builtinDefaultShopId })
    return normalizeState(JSON.parse(raw))
  } catch {
    return normalizeState({ shops: clone(defaultShops), defaultShopId: builtinDefaultShopId })
  }
}

export function getLocalAdminPin() {
  try {
    return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_ADMIN_PIN
  } catch {
    return DEFAULT_ADMIN_PIN
  }
}

export function setLocalAdminPin(pin) {
  localStorage.setItem(PIN_STORAGE_KEY, String(pin))
}

export async function verifyAdminPin(pin, syncMode) {
  if (syncMode === 'local') {
    if (String(pin).trim() === getLocalAdminPin()) return { ok: true }
    return { ok: false, error: 'Неверный PIN-код' }
  }

  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: String(pin).trim() }),
    })
    const ct = res.headers.get('content-type') || ''
    if (!ct.includes('application/json')) {
      // Локальный dev-сервер без API — проверяем локальный PIN
      if (String(pin).trim() === getLocalAdminPin()) return { ok: true }
      return { ok: false, error: 'Неверный PIN-код' }
    }
    const json = await res.json()
    if (res.ok && json.ok) return { ok: true }
    return { ok: false, error: json.error || 'Неверный PIN-код' }
  } catch {
    return { ok: false, error: 'Нет связи с сервером' }
  }
}

export function useShops({ adminPin = '', onAuthExpired } = {}) {
  const [state, setState] = useState(loadCachedState)
  const [syncMode, setSyncMode] = useState('loading') // 'loading' | 'cloud' | 'unconfigured' | 'local'
  const [serverHasData, setServerHasData] = useState(false)
  const [isCustomPin, setIsCustomPin] = useState(() => getLocalAdminPin() !== DEFAULT_ADMIN_PIN)
  const [saveStatus, setSaveStatus] = useState('idle') // 'idle' | 'saving' | 'saved' | 'error'
  const [saveError, setSaveError] = useState('')
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [storageError, setStorageError] = useState('')
  const [dirtyTick, setDirtyTick] = useState(0)

  const stateRef = useRef(state)
  stateRef.current = state
  const onAuthExpiredRef = useRef(onAuthExpired)
  onAuthExpiredRef.current = onAuthExpired
  const saveSeqRef = useRef(0)

  const persistCache = useCallback((nextState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState))
      setStorageError('')
    } catch {
      setStorageError('Недостаточно места в браузере (localStorage). Используйте ссылки на фото вместо загрузки больших файлов.')
    }
  }, [])

  // Загрузка актуального меню с сервера (/api/shops)
  const refreshFromServer = useCallback(async () => {
    try {
      const res = await fetch('/api/shops', { cache: 'no-store' })
      const ct = res.headers.get('content-type') || ''
      if (!ct.includes('application/json')) {
        setSyncMode('local')
        setIsCustomPin(getLocalAdminPin() !== DEFAULT_ADMIN_PIN)
        return { ok: false, mode: 'local' }
      }
      const json = await res.json()
      setIsCustomPin(Boolean(json.isCustomPin))

      if (!json.configured) {
        setSyncMode('unconfigured')
        return { ok: true, mode: 'unconfigured' }
      }

      setSyncMode('cloud')
      if (res.ok && json.data && json.data.shops) {
        const normalized = normalizeState(json.data)
        setState(normalized)
        persistCache(normalized)
        setServerHasData(true)
        if (json.data.updatedAt) setLastSavedAt(json.data.updatedAt)
      } else {
        setServerHasData(false)
      }
      return { ok: true, mode: 'cloud' }
    } catch {
      setSyncMode('local')
      return { ok: false, mode: 'local' }
    }
  }, [persistCache])

  useEffect(() => {
    refreshFromServer()
  }, [refreshFromServer])

  // Сохранение в localStorage-кэш
  useEffect(() => {
    persistCache(state)
  }, [state, persistCache])

  // Отправка в облако (Upstash Redis через /api/shops)
  const saveToCloud = useCallback(async (payload, pin) => {
    if (!pin) return false
    const seq = ++saveSeqRef.current
    setSaveStatus('saving')
    setSaveError('')
    try {
      const res = await fetch('/api/shops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Pin': pin,
        },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => ({}))
      if (seq !== saveSeqRef.current) return false

      if (res.status === 401) {
        setSaveStatus('error')
        setSaveError('PIN-код изменился. Войдите снова.')
        onAuthExpiredRef.current?.()
        return false
      }
      if (!res.ok) {
        setSaveStatus('error')
        setSaveError(json.error || 'Не удалось сохранить в облако')
        return false
      }

      setServerHasData(true)
      setSaveStatus('saved')
      setSaveError('')
      setLastSavedAt(json.updatedAt || new Date().toISOString())
      return true
    } catch {
      if (seq !== saveSeqRef.current) return false
      setSaveStatus('error')
      setSaveError('Нет сети — не удалось сохранить в облако')
      return false
    }
  }, [])

  // Автосохранение в облако с дебаунсом 500мс при любых правках в админке
  useEffect(() => {
    if (dirtyTick === 0) return
    if (syncMode !== 'cloud' || !adminPin) return
    setSaveStatus('saving')
    const timer = setTimeout(() => {
      saveToCloud(stateRef.current, adminPin)
    }, 500)
    return () => clearTimeout(timer)
  }, [dirtyTick, syncMode, adminPin, saveToCloud])

  const retrySave = useCallback(() => {
    if (syncMode === 'cloud' && adminPin) {
      return saveToCloud(stateRef.current, adminPin)
    }
    return Promise.resolve(false)
  }, [syncMode, adminPin, saveToCloud])

  // Синхронизация между вкладками браузера (для локального режима)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setState(loadCachedState())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const mutate = useCallback((updater) => {
    setState(updater)
    setDirtyTick((t) => t + 1)
  }, [])

  const updateShop = useCallback(
    (shopId, patch) => {
      mutate((prev) => {
        const current = prev.shops[shopId]
        if (!current) return prev
        const nextShop = {
          ...current,
          ...patch,
          theme: patch.theme ? { ...current.theme, ...patch.theme } : current.theme,
        }
        return {
          ...prev,
          shops: { ...prev.shops, [shopId]: nextShop },
        }
      })
    },
    [mutate]
  )

  const createShop = useCallback(
    (name) => {
      const existing = stateRef.current.shops
      const base = slugifyId(name)
      let id = base
      let suffix = 2
      while (existing[id]) {
        id = `${base}-${suffix++}`
      }
      const fresh = normalizeShop(id, {
        name: name.trim() || 'Новое заведение',
        tagline: 'Вкусная еда с быстрой доставкой',
        deliveryArea: 'Город',
        workingHours: '10:00 — 22:00',
        address: '',
        whatsapp: '',
        currency: '₸',
        deliveryFee: 1000,
        freeDeliveryFrom: 10000,
        minOrder: 0,
        theme: { mode: 'dark', brand: '#ebc083' },
        categories: ['Хиты', 'Основное', 'Напитки'],
        items: [],
      })
      mutate((prev) => ({
        ...prev,
        shops: { ...prev.shops, [id]: fresh },
      }))
      return id
    },
    [mutate]
  )

  const duplicateShop = useCallback(
    (sourceId) => {
      const existing = stateRef.current.shops
      const src = existing[sourceId]
      if (!src) return ''
      const base = `${sourceId}-copy`
      let id = base
      let suffix = 2
      while (existing[id]) {
        id = `${base}-${suffix++}`
      }
      const copy = clone(src)
      copy.id = id
      copy.name = `${src.name} (копия)`
      mutate((prev) => ({
        ...prev,
        shops: { ...prev.shops, [id]: copy },
      }))
      return id
    },
    [mutate]
  )

  const deleteShop = useCallback(
    (shopId) => {
      mutate((prev) => {
        const ids = Object.keys(prev.shops)
        if (ids.length <= 1 || !prev.shops[shopId]) return prev
        const nextShops = { ...prev.shops }
        delete nextShops[shopId]
        const nextDefault = prev.defaultShopId === shopId ? Object.keys(nextShops)[0] : prev.defaultShopId
        return { shops: nextShops, defaultShopId: nextDefault }
      })
    },
    [mutate]
  )

  const setDefaultShopId = useCallback(
    (shopId) => {
      mutate((prev) => (prev.shops[shopId] ? { ...prev, defaultShopId: shopId } : prev))
    },
    [mutate]
  )

  const addDish = useCallback(
    (shopId, dish) => {
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop) return prev
        const id = `${shopId}-${Date.now().toString(36)}`
        const category = dish.category || shop.categories[0] || 'Меню'
        const categories = shop.categories.includes(category) ? shop.categories : [...shop.categories, category]
        const item = {
          id,
          category,
          name: dish.name.trim(),
          subtitle: (dish.subtitle || '').trim(),
          description: (dish.description || '').trim(),
          weight: (dish.weight || '').trim(),
          price: Number(dish.price) || 0,
          oldPrice: dish.oldPrice ? Number(dish.oldPrice) : null,
          image: (dish.image || '').trim(),
          badge: dish.badge?.trim() || null,
          available: dish.available !== false,
        }
        return {
          ...prev,
          shops: {
            ...prev.shops,
            [shopId]: { ...shop, categories, items: [item, ...shop.items] },
          },
        }
      })
    },
    [mutate]
  )

  const updateDish = useCallback(
    (shopId, dishId, patch) => {
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop) return prev
        const items = shop.items.map((item) =>
          item.id === dishId
            ? {
                ...item,
                ...patch,
                price: patch.price !== undefined ? Number(patch.price) || 0 : item.price,
                oldPrice:
                  patch.oldPrice !== undefined ? (patch.oldPrice ? Number(patch.oldPrice) : null) : item.oldPrice,
                badge: patch.badge !== undefined ? patch.badge?.trim() || null : item.badge,
              }
            : item
        )
        return {
          ...prev,
          shops: { ...prev.shops, [shopId]: { ...shop, items } },
        }
      })
    },
    [mutate]
  )

  const deleteDish = useCallback(
    (shopId, dishId) => {
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop) return prev
        return {
          ...prev,
          shops: {
            ...prev.shops,
            [shopId]: { ...shop, items: shop.items.filter((i) => i.id !== dishId) },
          },
        }
      })
    },
    [mutate]
  )

  const duplicateDish = useCallback(
    (shopId, dishId) => {
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop) return prev
        const idx = shop.items.findIndex((i) => i.id === dishId)
        if (idx === -1) return prev
        const orig = shop.items[idx]
        const copy = {
          ...orig,
          id: `${shopId}-${Date.now().toString(36)}`,
          name: `${orig.name} (копия)`,
        }
        const nextItems = [...shop.items]
        nextItems.splice(idx + 1, 0, copy)
        return {
          ...prev,
          shops: { ...prev.shops, [shopId]: { ...shop, items: nextItems } },
        }
      })
    },
    [mutate]
  )

  const moveDish = useCallback(
    (shopId, dishId, direction) => {
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop) return prev
        const idx = shop.items.findIndex((i) => i.id === dishId)
        const target = idx + direction
        if (idx === -1 || target < 0 || target >= shop.items.length) return prev
        const nextItems = [...shop.items]
        ;[nextItems[idx], nextItems[target]] = [nextItems[target], nextItems[idx]]
        return {
          ...prev,
          shops: { ...prev.shops, [shopId]: { ...shop, items: nextItems } },
        }
      })
    },
    [mutate]
  )

  const addCategory = useCallback(
    (shopId, name) => {
      const clean = name.trim()
      if (!clean) return
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop || shop.categories.includes(clean)) return prev
        return {
          ...prev,
          shops: {
            ...prev.shops,
            [shopId]: { ...shop, categories: [...shop.categories, clean] },
          },
        }
      })
    },
    [mutate]
  )

  const renameCategory = useCallback(
    (shopId, oldName, newName) => {
      const clean = newName.trim()
      if (!clean || clean === oldName) return
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop || shop.categories.includes(clean)) return prev
        const categories = shop.categories.map((c) => (c === oldName ? clean : c))
        const items = shop.items.map((item) => (item.category === oldName ? { ...item, category: clean } : item))
        return {
          ...prev,
          shops: { ...prev.shops, [shopId]: { ...shop, categories, items } },
        }
      })
    },
    [mutate]
  )

  const deleteCategory = useCallback(
    (shopId, name) => {
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop) return prev
        const categories = shop.categories.filter((c) => c !== name)
        const fallback = categories[0] || 'Меню'
        const items = shop.items.map((item) => (item.category === name ? { ...item, category: fallback } : item))
        return {
          ...prev,
          shops: { ...prev.shops, [shopId]: { ...shop, categories, items } },
        }
      })
    },
    [mutate]
  )

  const moveCategory = useCallback(
    (shopId, name, direction) => {
      mutate((prev) => {
        const shop = prev.shops[shopId]
        if (!shop) return prev
        const idx = shop.categories.indexOf(name)
        const target = idx + direction
        if (idx === -1 || target < 0 || target >= shop.categories.length) return prev
        const categories = [...shop.categories]
        ;[categories[idx], categories[target]] = [categories[target], categories[idx]]
        return {
          ...prev,
          shops: { ...prev.shops, [shopId]: { ...shop, categories } },
        }
      })
    },
    [mutate]
  )

  const importData = useCallback(
    (payload) => {
      const next = normalizeState(payload)
      mutate(() => next)
      return next
    },
    [mutate]
  )

  const resetToDefaults = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    const fresh = normalizeState({ shops: clone(defaultShops), defaultShopId: builtinDefaultShopId })
    mutate(() => fresh)
  }, [mutate])

  return {
    shops: state.shops,
    defaultShopId: state.defaultShopId,
    syncMode,
    serverHasData,
    isCustomPin,
    saveStatus,
    saveError,
    lastSavedAt,
    storageError,
    refreshFromServer,
    retrySave,
    updateShop,
    createShop,
    duplicateShop,
    deleteShop,
    setDefaultShopId,
    addDish,
    updateDish,
    deleteDish,
    duplicateDish,
    moveDish,
    addCategory,
    renameCategory,
    deleteCategory,
    moveCategory,
    importData,
    resetToDefaults,
  }
}
