import React, { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'

export function StickyNav({ categories, activeCategory, onCategoryChange, searchQuery, onSearchChange }) {
  const startRef = useRef(null)
  const chipsRef = useRef(null)

  useEffect(() => {
    const track = chipsRef.current
    const chip = track?.querySelector('[aria-pressed="true"]')
    if (!chip) return
    track.scrollTo({ left: chip.offsetLeft - (track.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' })
  }, [activeCategory])

  const toListStart = () => {
    const top = startRef.current.getBoundingClientRect().top
    if (top < 0) window.scrollTo({ top: window.scrollY + top })
  }

  return (
    <>
      <div ref={startRef} aria-hidden="true" />
      <nav className="nav">
        <div className="nav-inner">
          <div className="search">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 pointer-events-none" style={{ color: 'var(--muted)' }} />
            <input
              type="search"
              enterKeyHint="search"
              placeholder="Найти блюдо"
              aria-label="Найти блюдо"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value)
                toListStart()
              }}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              className="search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-0.5 top-0.5 w-11 h-11 grid place-items-center"
                aria-label="Очистить поиск"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="chips" ref={chipsRef}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
                onClick={() => {
                  onCategoryChange(cat)
                  toListStart()
                }}
                className="chip"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </>
  )
}
