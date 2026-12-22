import React from 'react'
import { ChevronRight, Heart, Search, SearchX } from 'lucide-react'
import { FoodCard } from './FoodCard'

function SectionTitle({ title, emoji, rightAction }) {
  return (
    <div className="sec-head">
      <span className="gold-rule" aria-hidden="true" />
      <h2 className="sec-title">
        <span>{title}</span>
        {emoji && (
          <span className="sec-emoji" aria-hidden="true">
            {emoji}
          </span>
        )}
      </h2>
      <span className="gold-rule" aria-hidden="true" />
      {rightAction && <div className="sec-action">{rightAction}</div>}
    </div>
  )
}

export function MenuGrid({
  items,
  categories = [],
  currency = '₸',
  activeCategory,
  searchQuery,
  showFullCatalog = false,
  onShowFullCatalog,
  onToggleSearch,
  searchOpen,
  onlyFavorites = false,
  onToggleOnlyFavorites,
  favorites = {},
  onToggleFavorite,
  onAdd,
  onDetail,
  cart,
  onUpdate,
}) {
  const availableItems = items.filter((item) => item.available !== false)
  const favCount = availableItems.filter((item) => Boolean(favorites[String(item.id)])).length
  const query = searchQuery.trim().toLowerCase()
  const filtered = availableItems.filter((item) => {
    if (onlyFavorites && !favorites[String(item.id)]) return false
    const matchCategory = activeCategory === 'Все' || item.category === activeCategory
    const matchSearch = `${item.name} ${item.description || ''}`.toLowerCase().includes(query)
    return matchCategory && matchSearch
  })

  const sectionActions = (
    <div className="flex items-center gap-1.5">
      {favCount > 0 && onToggleOnlyFavorites && (
        <button
          type="button"
          onClick={() => onToggleOnlyFavorites(!onlyFavorites)}
          className={onlyFavorites ? 'sec-search-btn is-fav-active' : 'sec-search-btn'}
          aria-label="Показать избранное"
          aria-pressed={onlyFavorites}
          title="Избранные блюда"
        >
          <Heart className={onlyFavorites ? 'w-4 h-4 fill-current' : 'w-4 h-4'} />
        </button>
      )}
      <button
        type="button"
        onClick={() => onToggleSearch?.(!searchOpen)}
        className={searchOpen ? 'sec-search-btn is-active' : 'sec-search-btn'}
        aria-label="Поиск по меню"
        title="Поиск по меню"
      >
        <Search className="w-4 h-4" />
      </button>
    </div>
  )

  if (filtered.length === 0) {
    return (
      <main className="menu-stage">
        <div className="empty">
          <SearchX className="w-10 h-10 mb-2" style={{ color: 'var(--brand)' }} />
          <strong>{onlyFavorites ? 'В избранном пусто' : 'Ничего не нашлось'}</strong>
          <p>
            {onlyFavorites
              ? 'Отметьте любимые блюда сердечком, чтобы быстро находить их.'
              : 'Попробуйте другое название или выберите другую категорию.'}
          </p>
        </div>
      </main>
    )
  }

  const isHomeShowcase = activeCategory === 'Все' && !query && !showFullCatalog && !onlyFavorites

  const renderCard = (item) => (
    <FoodCard
      key={item.id}
      item={item}
      currency={currency}
      qty={cart?.[item.id]?.qty || 0}
      isFavorite={Boolean(favorites[String(item.id)])}
      onToggleFavorite={onToggleFavorite}
      onUpdate={onUpdate}
      onAdd={onAdd}
      onDetail={onDetail}
    />
  )

  // Главный экран: витрина «Популярные блюда 🔥» (первые 4 позиции, как в макете) + кнопка ко всему меню
  if (isHomeShowcase) {
    const popular = filtered.slice(0, 4)
    const remainingCount = Math.max(0, filtered.length - popular.length)

    return (
      <main className="menu-stage">
        <section>
          <SectionTitle title="Популярные блюда" emoji="🔥" rightAction={sectionActions} />
          <div className="lux-grid">{popular.map(renderCard)}</div>

          {remainingCount > 0 && onShowFullCatalog && (
            <div className="all-menu-btn-wrap">
              <button type="button" onClick={onShowFullCatalog} className="all-menu-btn">
                <span>Смотреть всё меню ({filtered.length})</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      </main>
    )
  }

  // Полный каталог или выбранная категория / поиск
  const groups = []
  if (onlyFavorites) {
    groups.push({ title: `Избранное (${filtered.length})`, items: filtered })
  } else if (activeCategory === 'Все' && !query) {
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
    groups.push({
      title: query ? `Найдено: ${filtered.length}` : activeCategory,
      items: filtered,
    })
  }

  return (
    <main className="menu-stage">
      {groups.map((group, idx) => (
        <section key={group.title} className={idx > 0 ? 'mt-6' : ''}>
          <SectionTitle
            title={group.title}
            rightAction={idx === 0 ? sectionActions : undefined}
          />
          <div className="lux-grid">{group.items.map(renderCard)}</div>
        </section>
      ))}
    </main>
  )
}
