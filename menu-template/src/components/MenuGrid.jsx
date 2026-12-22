import React from 'react'
import { SearchX } from 'lucide-react'
import { FoodCard } from './FoodCard'

// cart и onUpdate необязательны: если передать, на блюдах появится счётчик «− 2 +»
export function MenuGrid({ items, activeCategory, searchQuery, onAdd, onDetail, cart, onUpdate }) {
  const query = searchQuery.trim().toLowerCase()
  const filtered = items.filter((item) => {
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
  // блюда с меткой (badge) выносим наверх крупными фото
  const featured = showAll ? filtered.filter((item) => item.badge) : []

  const groups = []
  if (showAll) {
    filtered.forEach((item) => {
      const title = item.category || 'Меню'
      const group = groups.find((g) => g.title === title)
      if (group) group.items.push(item)
      else groups.push({ title, items: [item] })
    })
  } else {
    groups.push({ title: query ? `Нашлось: ${filtered.length}` : activeCategory, items: filtered })
  }

  const renderCard = (item, isFeatured) => (
    <FoodCard
      key={item.id}
      item={item}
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
