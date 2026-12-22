import React from 'react'
import { formatPrice } from '../utils/format'

export function CartBar({ cart, currency = '₸', onClick }) {
  const lines = Object.values(cart)
  const count = lines.reduce((sum, item) => sum + item.qty, 0)
  if (!count) return null
  const sum = lines.reduce((acc, item) => acc + item.price * item.qty, 0)

  return (
    <>
      <div className="cartbar-space" aria-hidden="true" />
      <button type="button" className="cartbar" onClick={onClick}>
        <span className="cartbar-count">{count}</span>
        <span>Корзина</span>
        <span className="cartbar-total">{formatPrice(sum, currency)}</span>
      </button>
    </>
  )
}
