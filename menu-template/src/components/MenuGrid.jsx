import React from 'react'
import { SearchX } from 'lucide-react'
import { FoodCard } from './FoodCard'

export function MenuGrid({ items, categories = [], currency = '₸', activeCategory, searchQuery, onAdd, onDetail, cart, onUpdate }) {
  const availableItems = items.filter((item) => item.available !== false)
  const query = searchQuery.trim().toLowerCase()
  const filtered = availableItems.filter((item) => {
    const matchCategory = activeCategory === 'Все' || item.category === activeCategory
    const matchSearch = `${item.name} ${item.description || ''}`.toLowerCase().includes(query)
    return matchCategory && matchSearch
  })

  if (filtered.length === 0) {
    return (
      <div className="empty">
        <SearchX className="w-10 h-10 mb-2" />
        <strong>Ничего не нашлось</strong>
        <p>Попробуйте другое название или другую категорию.</p>
      </div>
    )
  }

  const showAll = activeCategory === 'Все' && !query
  const featured = showAll ? filtered.filter((item) => item.badge) : []

  const groups = []
  if (showAll) {
    // Соблюдаем порядок категорий, заданный в админке
    const order = [...categories]
    filtered.forEach((item) => {
      const title = item.category || 'Меню'
      if (!order.includes(title)) order.push(title)
    })
    order.forEach((title) => {
      const groupItems = filtered.filter((item) => (item.category || 'Меню') === title)
      if (groupItems.length > 0) {
        groups.push({ title, items: groupItems })
      }
    })
  } else {
    groups.push({ title: query ? `Нашлось: ${filtered.length}` : activeCategory, items: filtered })
  }

  const renderCard = (item, isFeatured) => (
    <FoodCard
      key={item.id}
      item={item}
      currency={currency}
      featured={isFeatured}
      qty={cart?.[item.id]?.qty || 0}
      onUpdate={onUpdate}
      onAdd={onAdd}
      onDetail={onDetail}
    />
  )

  return (
    <main className="menu">
      {featured.length > 1 && (
        <section>
          <h2 className="menu-title">Советуем</h2>
          <div className="featured">{featured.map((item) => renderCard(item, true))}</div>
        </section>
      )}
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="menu-title">{group.title}</h2>
          <div>{group.items.map((item) => renderCard(item, false))}</div>
        </section>
      ))}
    </main>
  )
}
