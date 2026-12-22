import React from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { formatPrice } from '../utils/format'

export function CartItem({ item, currency = '₸', onUpdate, onRemove }) {
  const last = item.qty <= 1

  return (
    <div className="line">
      {item.image && (
        <img className="line-thumb" src={item.image} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />
      )}
      <div className="flex-1 min-w-0">
        <p className="line-name">{item.name}</p>
        {item.weight && <p className="line-sub">{item.weight}</p>}
        <div className="flex items-center justify-between gap-2 mt-1.5">
          <div className="stepper">
            <button
              type="button"
              onClick={() => (last ? onRemove(item.id) : onUpdate(item.id, -1))}
              aria-label={last ? `Удалить: ${item.name}` : `Меньше: ${item.name}`}
            >
              {last ? <Trash2 className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
            </button>
            <span>{item.qty}</span>
            <button type="button" onClick={() => onUpdate(item.id, 1)} aria-label={`Ещё: ${item.name}`}>
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <span className="line-total">{formatPrice(item.price * item.qty, currency)}</span>
        </div>
      </div>
    </div>
  )
}
