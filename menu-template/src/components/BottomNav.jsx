import React from 'react'
import { Home, Info, ShoppingCart } from 'lucide-react'

export function BottomNav({ activeTab, cartCount = 0, onSelect }) {
  const isHomeActive = activeTab === 'home' || activeTab === 'menu'
  const isCartActive = activeTab === 'cart'
  const isAboutActive = activeTab === 'about'

  return (
    <nav className="locked-bottom-nav" aria-label="Основная навигация">
      <button
        type="button"
        onClick={() => onSelect('home')}
        aria-current={isHomeActive ? 'page' : undefined}
        className={isHomeActive ? 'bnav-btn is-active' : 'bnav-btn'}
      >
        <Home className="w-5 h-5" strokeWidth={isHomeActive ? 2 : 1.65} />
        <span>Главная</span>
      </button>

      <button
        type="button"
        onClick={() => onSelect('cart')}
        aria-current={isCartActive ? 'page' : undefined}
        className={isCartActive ? 'bnav-btn is-active' : 'bnav-btn'}
      >
        <span className="bnav-icon-wrap">
          <ShoppingCart className="w-5 h-5" strokeWidth={isCartActive ? 2 : 1.65} />
          {cartCount > 0 && (
            <span className="bnav-badge" aria-label={`В корзине: ${cartCount}`}>
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </span>
        <span>Корзина</span>
      </button>

      <button
        type="button"
        onClick={() => onSelect('about')}
        aria-current={isAboutActive ? 'page' : undefined}
        className={isAboutActive ? 'bnav-btn is-active' : 'bnav-btn'}
      >
        <Info className="w-5 h-5" strokeWidth={isAboutActive ? 2 : 1.65} />
        <span>О нас</span>
      </button>
    </nav>
  )
}
