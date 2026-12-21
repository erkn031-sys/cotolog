import { useState, useCallback, useEffect } from 'react'

export function useCart(shopId) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(`cart_${shopId}`)
      return saved ? JSON.parse(saved) : {}
    } catch {
      return {}
    }
  })

  const [customerInfo, setCustomerInfo] = useState(() => {
    try {
      const saved = localStorage.getItem(`customer_${shopId}`)
      return saved ? JSON.parse(saved) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    localStorage.setItem(`cart_${shopId}`, JSON.stringify(cart))
  }, [cart, shopId])

  useEffect(() => {
    localStorage.setItem(`customer_${shopId}`, JSON.stringify(customerInfo))
  }, [customerInfo, shopId])

  const itemCount = useCallback(() => {
    return Object.values(cart).reduce((sum, item) => sum + item.qty, 0)
  }, [cart])

  const subtotal = useCallback(() => {
    return Object.values(cart).reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    )
  }, [cart])

  const addItem = useCallback((item) => {
    setCart((prev) => {
      if (prev[item.id]) {
        return {
          ...prev,
          [item.id]: { ...prev[item.id], qty: prev[item.id].qty + 1 },
        }
      }
      return { ...prev, [item.id]: { ...item, qty: 1 } }
    })
  }, [])

  const removeItem = useCallback((id) => {
    setCart((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const updateQty = useCallback((id, delta) => {
    setCart((prev) => {
      if (!prev[id]) return prev
      const nextQty = prev[id].qty + delta
      if (nextQty <= 0) {
        const { [id]: _, ...rest } = prev
        return rest
      }
      return {
        ...prev,
        [id]: { ...prev[id], qty: nextQty },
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
    itemCount: itemCount(),
    subtotal: subtotal(),
    addItem,
    removeItem,
    updateQty,
    clearCart,
    setCustomer,
  }
}