import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { shops as defaultShops, defaultShopId as builtinDefaultShopId } from '../data/shops'
import { slugifyId } from '../utils/format'

const STORAGE_KEY = 'menu_template_shops_v1'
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
    deliveryArea: shop.deliveryArea || '',
    workingHours: shop.workingHours || '',
    address: shop.address || '',
    whatsapp: shop.whatsapp || '',
    theme: {
      mode: shop.theme?.mode === 'dark' ? 'dark' : 'light',
      brand: shop.theme?.brand || '',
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
  const sourceShops = raw?.shops && typeof raw.shops === 'object' && Object.keys(raw.shops).length > 0
    ? raw.shops
    : defaultShops
  const normalizedShops = {}
  for (const [id, shop] of Object.entries(sourceShops)) {
    normalizedShops[id] = normalizeShop(id, shop)
  }
  const firstId = Object.keys(normalizedShops)[0]
  const defId = normalizedShops[raw?.defaultShopId] ? raw.defaultShopId : (normalizedShops[builtinDefaultShopId] ? builtinDefaultShopId : firstId)
  return { shops: normalizedShops, defaultShopId: defId }
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return normalizeState({ shops: clone(defaultShops), defaultShopId: builtinDefaultShopId })
    return normalizeState(JSON.parse(raw))
  } catch {
    return normalizeState({ shops: clone(defaultShops), defaultShopId: builtinDefaultShopId })
  }
}

export function getAdminPin() {
  try {
    return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_ADMIN_PIN
  } catch {
    return DEFAULT_ADMIN_PIN
  }
}

export function setAdminPin(pin) {
  localStorage.setItem(PIN_STORAGE_KEY, String(pin))
}

export function useShops() {
  const [state, setState] = useState(loadInitialState)
  const [storageError, setStorageError] = useState('')
  const stateRef = useRef(state)
  stateRef.current = state

  const baseline = useMemo(
    () => JSON.stringify(normalizeState({ shops: clone(defaultShops), defaultShopId: builtinDefaultShopId })),
    []
  )
  const hasLocalEdits = useMemo(() => JSON.stringify(state) !== baseline, [state, baseline])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      setStorageError('')
    } catch {
      setStorageError('Недостаточно места в браузере (localStorage). Используйте ссылки на фото вместо загрузки больших файлов.')
    }
  }, [state])

  // Синхронизация между вкладками браузера
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setState(loadInitialState())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const updateShop = useCallback((shopId, patch) => {
    setState((prev) => {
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
  }, [])

  const createShop = useCallback((name) => {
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
      theme: { mode: 'light', brand: '#12402f' },
      categories: ['Хиты', 'Основное', 'Напитки'],
      items: [],
    })
    setState((prev) => ({
      ...prev,
      shops: { ...prev.shops, [id]: fresh },
    }))
    return id
  }, [])

  const duplicateShop = useCallback((sourceId) => {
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
    setState((prev) => ({
      ...prev,
      shops: { ...prev.shops, [id]: copy },
    }))
    return id
  }, [])

  const deleteShop = useCallback((shopId) => {
    setState((prev) => {
      const ids = Object.keys(prev.shops)
      if (ids.length <= 1 || !prev.shops[shopId]) return prev
      const nextShops = { ...prev.shops }
      delete nextShops[shopId]
      const nextDefault = prev.defaultShopId === shopId ? Object.keys(nextShops)[0] : prev.defaultShopId
      return { shops: nextShops, defaultShopId: nextDefault }
    })
  }, [])

  const setDefaultShopId = useCallback((shopId) => {
    setState((prev) => (prev.shops[shopId] ? { ...prev, defaultShopId: shopId } : prev))
  }, [])

  const addDish = useCallback((shopId, dish) => {
    setState((prev) => {
      const shop = prev.shops[shopId]
      if (!shop) return prev
      const id = `${shopId}-${Date.now().toString(36)}`
      const category = dish.category || shop.categories[0] || 'Меню'
      const categories = shop.categories.includes(category) ? shop.categories : [...shop.categories, category]
      const item = {
        id,
        category,
        name: dish.name.trim(),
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
  }, [])

  const updateDish = useCallback((shopId, dishId, patch) => {
    setState((prev) => {
      const shop = prev.shops[shopId]
      if (!shop) return prev
      const items = shop.items.map((item) =>
        item.id === dishId
          ? {
              ...item,
              ...patch,
              price: patch.price !== undefined ? Number(patch.price) || 0 : item.price,
              oldPrice: patch.oldPrice !== undefined ? (patch.oldPrice ? Number(patch.oldPrice) : null) : item.oldPrice,
              badge: patch.badge !== undefined ? patch.badge?.trim() || null : item.badge,
            }
          : item
      )
      return {
        ...prev,
        shops: { ...prev.shops, [shopId]: { ...shop, items } },
      }
    })
  }, [])

  const deleteDish = useCallback((shopId, dishId) => {
    setState((prev) => {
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
  }, [])

  const duplicateDish = useCallback((shopId, dishId) => {
    setState((prev) => {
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
  }, [])

  const moveDish = useCallback((shopId, dishId, direction) => {
    setState((prev) => {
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
  }, [])

  const addCategory = useCallback((shopId, name) => {
    const clean = name.trim()
    if (!clean) return
    setState((prev) => {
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
  }, [])

  const renameCategory = useCallback((shopId, oldName, newName) => {
    const clean = newName.trim()
    if (!clean || clean === oldName) return
    setState((prev) => {
      const shop = prev.shops[shopId]
      if (!shop || shop.categories.includes(clean)) return prev
      const categories = shop.categories.map((c) => (c === oldName ? clean : c))
      const items = shop.items.map((item) => (item.category === oldName ? { ...item, category: clean } : item))
      return {
        ...prev,
        shops: { ...prev.shops, [shopId]: { ...shop, categories, items } },
      }
    })
  }, [])

  const deleteCategory = useCallback((shopId, name) => {
    setState((prev) => {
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
  }, [])

  const moveCategory = useCallback((shopId, name, direction) => {
    setState((prev) => {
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
  }, [])

  const importData = useCallback((payload) => {
    const next = normalizeState(payload)
    setState(next)
    return next
  }, [])

  const resetToDefaults = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setState(normalizeState({ shops: clone(defaultShops), defaultShopId: builtinDefaultShopId }))
  }, [])

  return {
    shops: state.shops,
    defaultShopId: state.defaultShopId,
    hasLocalEdits,
    storageError,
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
