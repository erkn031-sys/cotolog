import React, { useEffect, useRef } from 'react'
import { ChevronLeft, Search, SearchX, X } from 'lucide-react'
import { ChefBrandIcon } from './Icons'
import { FoodCard } from './FoodCard'

export function MenuView({
  shop,
  categories,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  searchOpen,
  onToggleSearch,
  cart,
  onAdd,
  onUpdate,
  onDetail,
  onBack,
}) {
  const pillsRef = useRef(null)
  const searchInputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    const track = pillsRef.current
    const activePill = track?.querySelector('[aria-pressed="true"]')
    if (!activePill) return
    track.scrollTo({
      left: activePill.offsetLeft - (track.clientWidth - activePill.offsetWidth) / 2,
      behavior: 'smooth',
    })
  }, [activeCategory])

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60)
    }
  }, [searchOpen])

  const availableItems = shop.items.filter((item) => item.available !== false)
  const query = searchQuery.trim().toLowerCase()
  const filtered = availableItems.filter((item) => {
    const matchCategory = activeCategory === 'Все' || item.category === activeCategory
    const matchSearch = `${item.name} ${item.subtitle || ''} ${item.description || ''}`
      .toLowerCase()
      .includes(query)
    return matchCategory && matchSearch
  })

  const handleSelectCategory = (cat) => {
    onCategoryChange(cat)
    listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="screen-pane">
      {/* Зафиксированная верхняя часть меню (не скроллится, не дёргается) */}
      <header className="locked-header">
        <div className="top-bar">
          <button type="button" onClick={onBack} className="top-icon-btn" aria-label="На главную">
            <ChevronLeft className="w-5 h-5" strokeWidth={1.9} />
          </button>

          <div className="top-brand">
            <ChefBrandIcon className="top-brand-emblem" />
            <span className="top-brand-name">{shop.name}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (searchOpen && searchQuery) {
                onSearchChange('')
              }
              onToggleSearch(!searchOpen)
            }}
            className={searchOpen ? 'top-icon-btn is-active' : 'top-icon-btn'}
            aria-label={searchOpen ? 'Закрыть поиск' : 'Поиск по меню'}
          >
            {searchOpen ? <X className="w-5 h-5" strokeWidth={1.9} /> : <Search className="w-5 h-5" strokeWidth={1.9} />}
          </button>
        </div>

        {/* Раскрывающийся спокойный поиск */}
        {searchOpen && (
          <div className="calm-search-wrap">
            <div className="calm-search">
              <Search className="w-4 h-4 calm-search-icon" />
              <input
                ref={searchInputRef}
                type="search"
                enterKeyHint="search"
                placeholder="Найти блюдо..."
                aria-label="Найти блюдо"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                className="calm-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="calm-search-clear"
                  aria-label="Очистить поиск"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Фиксированная лента категорий */}
        <div className="pill-strip" ref={pillsRef} role="tablist" aria-label="Категории">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={activeCategory === cat}
              onClick={() => handleSelectCategory(cat)}
              className={activeCategory === cat ? 'cat-pill is-active' : 'cat-pill'}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Единственная прокручиваемая область */}
      <main className="scroll-body" ref={listRef}>
        {filtered.length === 0 ? (
          <div className="empty">
            <SearchX className="w-9 h-9 mb-2" style={{ color: 'var(--muted)' }} />
            <strong>Ничего не нашлось</strong>
            <p>Попробуйте другое название или выберите «Все».</p>
          </div>
        ) : (
          <div className="dish-list">
            {filtered.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                currency={shop.currency}
                qty={cart?.[item.id]?.qty || 0}
                onAdd={onAdd}
                onUpdate={onUpdate}
                onDetail={onDetail}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
