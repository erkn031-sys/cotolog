import React, { useEffect, useRef, useState } from 'react'
import { Check, Minus, Plus, UtensilsCrossed } from 'lucide-react'
import { formatPrice } from '../utils/format'

export function FoodCard({ item, currency = '₸', onAdd, onDetail, qty = 0, onUpdate, featured = false }) {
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
    timer.current = setTimeout(() => setDone(false), 900)
  }

  const change = (delta) => (e) => {
    e.stopPropagation()
    onUpdate(String(item.id), delta)
  }

  const hasDiscount = item.oldPrice && Number(item.oldPrice) > Number(item.price)

  return (
    <article className={featured ? 'dish dish--featured' : 'dish'} onClick={() => onDetail(item)}>
      <div className="dish-text" style={{ order: featured ? 2 : 0 }}>
        <button type="button" className="dish-name">
          {item.name}
        </button>
        {!featured && item.description && <p className="dish-desc">{item.description}</p>}
        <p className="dish-price">
          {formatPrice(item.price, currency)}
          {hasDiscount && <span className="dish-oldprice">{formatPrice(item.oldPrice, currency)}</span>}
          {item.weight && <span className="dish-weight">{item.weight}</span>}
        </p>
      </div>

      <div className="dish-media">
        {item.image && !broken ? (
          <img className="dish-photo" src={item.image} alt="" loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <div className="dish-photo dish-nophoto">
            <UtensilsCrossed className="w-8 h-8" />
          </div>
        )}

        {item.badge && <span className="badge">{item.badge}</span>}

        {qty > 0 && onUpdate ? (
          <div className="add-stepper" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={change(qty === 1 ? -999 : -1)} aria-label={`Убрать: ${item.name}`}>
              <Minus className="w-4 h-4" />
            </button>
            <span aria-live="polite">{qty}</span>
            <button type="button" onClick={change(1)} aria-label={`Ещё: ${item.name}`}>
              <Plus className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button type="button" className={done ? 'add is-done' : 'add'} onClick={add} aria-label={`Добавить: ${item.name}`}>
            {done ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </button>
        )}
      </div>
    </article>
  )
}
