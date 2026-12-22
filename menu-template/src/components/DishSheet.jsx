import React from 'react'
import { BottomSheet } from './BottomSheet'
import { formatPrice } from '../utils/format'

export function DishSheet({ item, currency = '₸', onClose, onAdd }) {
  if (!item) return null

  const hasDiscount = item.oldPrice && Number(item.oldPrice) > Number(item.price)

  const footer = (
    <button
      type="button"
      className="cta"
      onClick={() => {
        onAdd(item)
        onClose()
      }}
    >
      <span>Добавить</span>
      <span>{formatPrice(item.price, currency)}</span>
    </button>
  )

  return (
    <BottomSheet isOpen onClose={onClose} title={item.name} footer={footer}>
      {item.image && (
        <div className="relative">
          <img
            src={item.image}
            alt={item.name}
            className="w-full rounded-3xl object-cover"
            style={{ aspectRatio: '4 / 3' }}
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          {item.badge && <span className="badge">{item.badge}</span>}
        </div>
      )}
      <div className="px-1">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xl font-extrabold">{formatPrice(item.price, currency)}</span>
          {hasDiscount && (
            <span className="dish-oldprice text-sm">{formatPrice(item.oldPrice, currency)}</span>
          )}
          {item.weight && (
            <span className="text-sm" style={{ color: 'var(--muted)' }}>
              {item.weight}
            </span>
          )}
        </div>
        {item.description && <p className="mt-2 leading-relaxed">{item.description}</p>}
      </div>
    </BottomSheet>
  )
}
