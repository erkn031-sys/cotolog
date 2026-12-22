import React, { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { CategoryIcon } from './Icons'

export function StickyNav({
  categories,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  searchOpen,
  onToggleSearch,
  navAnchorRef,
}) {
  const internalRef = useRef(null)
  const startRef = navAnchorRef || internalRef
  const tilesRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    const track = tilesRef.current
    const activeTile = track?.querySelector('[aria-pressed="true"]')
    if (!activeTile) return
    track.scrollTo({
      left: activeTile.offsetLeft - (track.clientWidth - activeTile.offsetWidth) / 2,
      behavior: 'smooth',
    })
  }, [activeCategory])

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60)
    }
  }, [searchOpen])

  const toListStart = () => {
    const el = startRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top
    if (top < 0) window.scrollTo({ top: window.scrollY + top, behavior: 'smooth' })
  }

  return (
    <>
      <div ref={startRef} aria-hidden="true" />
      <nav className="cat-nav" aria-label="Категории меню">
        <div className="cat-nav-inner">
          <div className="cat-strip" ref={tilesRef}>
            {categories.map((cat) => {
              const isAll = cat === 'Все'
              const isActive = activeCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    onCategoryChange(cat)
                    toListStart()
                  }}
                  className={isActive ? 'cat-tile is-active' : 'cat-tile'}
                >
                  <CategoryIcon name={cat} className="cat-tile-icon" />
                  <span className="cat-tile-label">{isAll ? 'Все\nменю' : cat}</span>
                </button>
              )
            })}
          </div>

          {(searchOpen || searchQuery) && (
            <div className="search-drawer">
              <div className="search-field">
                <Search className="search-field-icon w-4 h-4" />
                <input
                  ref={searchInputRef}
                  type="search"
                  enterKeyHint="search"
                  placeholder="Найти плов, манты, шашлык..."
                  aria-label="Найти блюдо"
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchChange(e.target.value)
                    toListStart()
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  className="search-field-input"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (searchQuery) {
                      onSearchChange('')
                    } else {
                      onToggleSearch?.(false)
                    }
                  }}
                  className="search-field-clear"
                  aria-label={searchQuery ? 'Очистить поиск' : 'Скрыть поиск'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  )
}
