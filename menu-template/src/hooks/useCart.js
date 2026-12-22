import { useState, useCallback, useEffect, useMemo } from 'react'

function readJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

export function useCart(shopId, menuItems = []) {
  const [cart, setCart] = useState(() => readJson(`cart_${shopId}`, {}))
  const [customerInfo, setCustomerInfo] = useState(() => readJson(`customer_${shopId}`, {}))

  // Перечитываем корзину при смене заведения
  useEffect(() => {
    setCart(readJson(`cart_${shopId}`, {}))
    setCustomerInfo(readJson(`customer_${shopId}`, {}))
  }, [shopId])

  // Синхронизируем цены, названия и наличие блюд с актуальным меню
  useEffect(() => {
    if (!menuItems || menuItems.length === 0) return
    const byId = new Map(menuItems.map((item) => [String(item.id), item]))
    setCart((prev) => {
      let changed = false
      const next = {}
      for (const [id, line] of Object.entries(prev)) {
        const fresh = byId.get(id)
        if (!fresh || fresh.available === false) {
          changed = true
          continue
        }
        if (
          line.price !== fresh.price ||
          line.name !== fresh.name ||
          line.weight !== fresh.weight ||
          line.image !== fresh.image
        ) {
          changed = true
          next[id] = { ...fresh, qty: line.qty }
        } else {
          next[id] = line
        }
      }
      return changed ? next : prev
    })
  }, [menuItems])

  useEffect(() => {
    try {
      localStorage.setItem(`cart_${shopId}`, JSON.stringify(cart))
    } catch {
      // ignore storage errors
    }
  }, [cart, shopId])

  useEffect(() => {
    try {
      localStorage.setItem(`customer_${shopId}`, JSON.stringify(customerInfo))
    } catch {
      // ignore storage errors
    }
  }, [customerInfo, shopId])

  const itemCount = useMemo(
    () => Object.values(cart).reduce((sum, item) => sum + item.qty, 0),
    [cart]
  )

  const subtotal = useMemo(
    () => Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  )

  const addItem = useCallback((item) => {
    if (item.available === false) return
    setCart((prev) => {
      const id = String(item.id)
      if (prev[id]) {
        return {
          ...prev,
          [id]: { ...item, qty: prev[id].qty + 1 },
        }
      }
      return { ...prev, [id]: { ...item, qty: 1 } }
    })
  }, [])

  const removeItem = useCallback((id) => {
    setCart((prev) => {
      const key = String(id)
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }, [])

  const updateQty = useCallback((id, delta) => {
    setCart((prev) => {
      const key = String(id)
      if (!prev[key]) return prev
      const nextQty = prev[key].qty + delta
      if (nextQty <= 0) {
        const { [key]: _, ...rest } = prev
        return rest
      }
      return {
        ...prev,
        [key]: { ...prev[key], qty: nextQty },
      }
    })
  }, [])

  const clearCart = useCallback(() => {
    setCart({})
  }, [])

  const setCustomer = useCallback((info) => {
    setCustomerInfo(info)
  }, [])

  return {
    cart,
    customerInfo,
    itemCount,
    subtotal,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    setCustomer,
  }
}
