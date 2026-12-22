import React, { useEffect, useState } from 'react'
import { Check, Minus, Plus, UtensilsCrossed } from 'lucide-react'
import { formatPrice } from '../utils/format'

export function FoodCard({ item, currency = '₸', onAdd, onDetail, qty = 0, onUpdate }) {
  const [broken, setBroken] = useState(false)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    setBroken(false)
  }, [item.image])

  const add = (e) => {
    e.stopPropagation()
    onAdd(item)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 500)
  }

  const change = (delta) => (e) => {
    e.stopPropagation()
    onUpdate(String(item.id), delta)
  }

  const hasDiscount = item.oldPrice && Number(item.oldPrice) > Number(item.price)
  const subText = item.subtitle || item.weight || ''

  return (
    <article className="calm-dish-card" onClick={() => onDetail(item)}>
      <div className="calm-dish-thumb">
        {item.image && !broken ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setBroken(true)}
          />
        ) : (
          <div className="calm-dish-nophoto">
            <UtensilsCrossed className="w-6 h-6 opacity-45" />
          </div>
        )}
      </div>

      <div className="calm-dish-body">
        <div className="calm-dish-top">
          <h3 className="calm-dish-name">{item.name}</h3>
          {subText && <p className="calm-dish-sub">{subText}</p>}
        </div>

        <div className="calm-dish-bottom">
          <div className="calm-dish-prices">
            <span className="calm-dish-price">{formatPrice(item.price, currency)}</span>
            {hasDiscount && (
              <span className="calm-dish-old">{formatPrice(item.oldPrice, currency)}</span>
            )}
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            {qty > 0 && onUpdate ? (
              <div className="calm-stepper">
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
                onClick={add}
                className={justAdded ? 'calm-add-btn is-done' : 'calm-add-btn'}
                aria-label={`Добавить: ${item.name}`}
              >
                {justAdded ? <Check className="w-4 h-4" strokeWidth={2.4} /> : <Plus className="w-4 h-4" strokeWidth={2.3} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
