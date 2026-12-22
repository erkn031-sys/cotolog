import React from 'react'
import { Heart, Star } from 'lucide-react'
import { BottomSheet } from './BottomSheet'
import { formatPrice } from '../utils/format'

export function DishSheet({ item, currency = '₸', isFavorite = false, onToggleFavorite, onClose, onAdd }) {
  if (!item) return null

  const hasDiscount = item.oldPrice && Number(item.oldPrice) > Number(item.price)
  const isHit = item.badge && item.badge.toLowerCase().includes('хит')

  const footer = (
    <button
      type="button"
      className="cta"
      onClick={() => {
        onAdd(item)
        onClose()
      }}
    >
      <span>Добавить в заказ</span>
      <span>{formatPrice(item.price, currency)}</span>
    </button>
  )

  return (
    <BottomSheet isOpen onClose={onClose} title={item.name} footer={footer}>
      {item.image && (
        <div className="relative rounded-3xl overflow-hidden border" style={{ borderColor: 'var(--brand-border)' }}>
          <img
            src={item.image}
            alt={item.name}
            className="w-full object-cover"
            style={{ aspectRatio: '4 / 3' }}
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          {item.badge && (
            <span className="lux-badge" style={{ position: 'absolute', top: 12, left: 12 }}>
              {isHit && <Star className="w-3 h-3 fill-current" />}
              <span>{item.badge}</span>
            </span>
          )}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(String(item.id))}
              className={isFavorite ? 'lux-fav is-liked' : 'lux-fav'}
              style={{ position: 'absolute', top: 12, right: 12, width: 36, height: 36 }}
              aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
              aria-pressed={isFavorite}
            >
              <Heart className={isFavorite ? 'w-4 h-4 fill-current' : 'w-4 h-4'} strokeWidth={2} />
            </button>
          )}
        </div>
      )}
      <div className="px-1 pt-1">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="text-2xl font-extrabold" style={{ color: 'var(--brand-light)' }}>
            {formatPrice(item.price, currency)}
          </span>
          {hasDiscount && (
            <span className="dish-oldprice text-sm">{formatPrice(item.oldPrice, currency)}</span>
          )}
          {item.weight && (
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: 'var(--soft)', color: 'var(--muted)' }}
            >
              {item.weight}
            </span>
          )}
        </div>
        {item.description && (
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            {item.description}
          </p>
        )}
      </div>
    </BottomSheet>
  )
}
