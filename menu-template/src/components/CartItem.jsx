import React from 'react'
import { Plus, Minus, Trash2 } from 'lucide-react'

export function CartItem({ item, onUpdate, onRemove }) {
  const priceFormatted = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'KZT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(item.price)

  const totalFormatted = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'KZT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(item.price * item.qty)

  return (
    <div className="flex items-center justify-between gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100">
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-gray-900 text-sm">{item.name}</h4>
        <p className="text-xs text-gray-500">{item.weight}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onUpdate(item.id, -1)}
          className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="font-medium text-gray-900 text-sm w-6 text-center">{item.qty}</span>
        <button
          onClick={() => onUpdate(item.id, 1)}
          className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      <div className="text-right min-w-[60px]">
        <span className="font-bold text-sm text-gray-900">{totalFormatted}</span>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="w-7 h-7 rounded-full bg-white border border-gray-200 text-gray-400 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}