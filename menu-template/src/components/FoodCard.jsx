import React, { useEffect, useRef, useState } from 'react'
import { Check, Heart, Minus, Plus, Star, UtensilsCrossed } from 'lucide-react'
import { formatPrice } from '../utils/format'

export function FoodCard({
  item,
  currency = '₸',
  onAdd,
  onDetail,
  qty = 0,
  onUpdate,
  isFavorite = false,
  onToggleFavorite,
}) {
  const [broken, setBroken] = useState(false)
  const [done, setDone] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    setBroken(false)
  }, [item.image])

  useEffect(() => () => clearTimeout(timer.current), [])

  const add = (e) => {
    e.stopPropagation()
    onAdd(item)
    setDone(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setDone(false), 750)
  }

  const change = (delta) => (e) => {
    e.stopPropagation()
    onUpdate(String(item.id), delta)
  }

  const toggleFav = (e) => {
    e.stopPropagation()
    onToggleFavorite?.(String(item.id))
  }

  const hasDiscount = item.oldPrice && Number(item.oldPrice) > Number(item.price)
  const isHit = item.badge && item.badge.toLowerCase().includes('хит')

  return (
    <article className="lux-card" onClick={() => onDetail(item)}>
      <div className="lux-card-media">
        {item.image && !broken ? (
          <img
            className="lux-card-img"
            src={item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setBroken(true)}
          />
        ) : (
          <div className="lux-card-img lux-card-nophoto">
            <UtensilsCrossed className="w-9 h-9 opacity-45" />
          </div>
        )}
        <div className="lux-card-scrim" aria-hidden="true" />
      </div>

      {/* Верхняя полоса: бейдж слева, избранное справа */}
      <div className="lux-card-top">
        {item.badge ? (
          <span className="lux-badge">
            {isHit && <Star className="w-3 h-3 fill-current" />}
            <span>{item.badge}</span>
          </span>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={toggleFav}
          className={isFavorite ? 'lux-fav is-liked' : 'lux-fav'}
          aria-label={isFavorite ? `Убрать из избранного: ${item.name}` : `В избранное: ${item.name}`}
          aria-pressed={isFavorite}
        >
          <Heart className={isFavorite ? 'w-4 h-4 fill-current' : 'w-4 h-4'} strokeWidth={1.9} />
        </button>
      </div>

      {/* Нижняя полоса: название на всю ширину, затем цена + кнопка */}
      <div className="lux-card-bottom">
        <h3 className="lux-card-name">{item.name}</h3>
        <div className="lux-card-foot">
          <div className="lux-card-prices">
            <span className="lux-card-price">{formatPrice(item.price, currency)}</span>
            {hasDiscount && (
              <span className="lux-card-oldprice">{formatPrice(item.oldPrice, currency)}</span>
            )}
          </div>

          <div className="lux-card-ctrl" onClick={(e) => e.stopPropagation()}>
            {qty > 0 && onUpdate ? (
              <div className="lux-stepper">
                <button
                  type="button"
                  onClick={change(qty === 1 ? -999 : -1)}
                  aria-label={`Убрать: ${item.name}`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span aria-live="polite">{qty}</span>
                <button type="button" onClick={change(1)} aria-label={`Ещё: ${item.name}`}>
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={done ? 'lux-add is-done' : 'lux-add'}
                onClick={add}
                aria-label={`Добавить: ${item.name}`}
              >
                {done ? <Check className="w-4 h-4" strokeWidth={2.6} /> : <Plus className="w-5 h-5" strokeWidth={2.4} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
