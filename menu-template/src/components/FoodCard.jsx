import React, { useState, useRef, useCallback } from 'react'
import { Plus, Minus, X } from 'lucide-react'

export function FoodCard({ item, onAdd, onDetail }) {
  const [counterOpen, setCounterOpen] = useState(false)
  const imgRef = useRef(null)
  const accent = 'currentColor'

  const handleCardClick = useCallback(() => {
    onDetail(item)
  }, [item, onDetail])

  const handleAddClick = useCallback((e) => {
    e.stopPropagation()
    setCounterOpen(true)
  }, [])

  const handleQtyChange = useCallback((delta) => {
    // The parent will handle adding; we just signal
    setCounterOpen(false)
    onAdd(item)
  }, [item, onAdd])

  const priceFormatted = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'KZT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(item.price)

  return (
    <article
      className="food-card group cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          ref={imgRef}
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80'
          }}
        />
        {item.badge && (
          <div className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-white/90 backdrop-blur text-[10px] font-bold uppercase tracking-tighter text-indigo-600 shadow-sm border border-white/50">
            {item.badge}
          </div>
        )}
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
      </div>

      <div className="p-3">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-gray-900 text-sm leading-snug group-hover:text-indigo-600 transition-colors">
            {item.name}
          </h3>
          <span className="font-bold text-sm text-gray-900">{priceFormatted}</span>
        </div>
        <p className="text-xs text-gray-500 line-clamp-2 mb-3">
          {item.description} • {item.weight}
        </p>

        {counterOpen ? (
          <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
            <button
              onClick={() => handleQtyChange(-1)}
              className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-xs font-bold hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-semibold text-sm text-gray-900 w-4 text-center">1</span>
            <button
              onClick={handleQtyChange}
              className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-3 h-3 text-[10px]" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleAddClick}
            className="w-full bg-indigo-600 text-white py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-1"
          >
            <Plus className="w-3 h-3" />
            <span>Добавить</span>
          </button>
        )}
      </div>
    </article>
  )
}