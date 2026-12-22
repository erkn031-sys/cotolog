import React from 'react'
import { Gift, Home, Info, LayoutGrid, Phone } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'menu', label: 'Меню', icon: LayoutGrid },
  { id: 'promo', label: 'Акции', icon: Gift },
  { id: 'about', label: 'О нас', icon: Info },
  { id: 'contacts', label: 'Контакты', icon: Phone },
]

export function BottomNav({ activeTab, onSelect }) {
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      <div className="bottom-nav-inner">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={isActive ? 'bottom-nav-item is-active' : 'bottom-nav-item'}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.1 : 1.7} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
