import React from 'react'
import { FoodCard } from './FoodCard'

export function MenuGrid({ items, activeCategory, searchQuery, onAdd, onDetail }) {
  const filtered = items.filter((item) => {
    const matchCategory =
      activeCategory === 'Все' || item.category === activeCategory
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchCategory && matchSearch
  })

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">Ничего не найдено</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 px-4 py-4">
      {filtered.map((item) => (
        <FoodCard
          key={item.id}
          item={item}
          onAdd={onAdd}
          onDetail={onDetail}
        />
      ))}
    </div>
  )
}