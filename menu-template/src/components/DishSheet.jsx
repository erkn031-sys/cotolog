import React from 'react'
import { BottomSheet } from './BottomSheet'
import { tenge } from './format'

// Карточка блюда на весь низ экрана: откройте её из onDetail
export function DishSheet({ item, onClose, onAdd }) {
  if (!item) return null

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
      <span>{tenge(item.price)}</span>
    </button>
  )

  return (
    <BottomSheet isOpen onClose={onClose} title={item.name} footer={footer}>
      {item.image && (
        <img
          src={item.image}
          alt={item.name}
          className="w-full rounded-3xl object-cover"
          style={{ aspectRatio: '4 / 3' }}
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
      )}
      <div className="px-1">
        {item.weight && (
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            {item.weight}
          </p>
        )}
        {item.description && <p className="mt-2 leading-relaxed">{item.description}</p>}
      </div>
    </BottomSheet>
  )
}
