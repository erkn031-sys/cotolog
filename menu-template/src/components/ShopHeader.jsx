import React from 'react'
import { ChevronRight, Gem, Heart, Settings } from 'lucide-react'
import { cleanWhatsApp } from '../utils/format'
import { BrushUnderline, ChefBrandIcon, ClocheIcon, WhatsAppIcon } from './Icons'

export function ShopHeader({ shop, showAdminShortcut, onOpenAdmin, onQuickOrder }) {
  const waPhone = cleanWhatsApp(shop.whatsapp)

  const handleWhatsApp = () => {
    if (onQuickOrder) {
      onQuickOrder()
      return
    }
    if (!waPhone) return
    const text = encodeURIComponent(`Здравствуйте! Хочу сделать заказ из ${shop.name}.`)
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  const heroTitle = shop.heroTitle || 'Настоящий вкус'
  const heroHighlight = shop.heroHighlight || 'Востока'
  const heroSubtitle = shop.heroSubtitle || 'Свежие блюда • Щедрые порции'
  const heroSubnote = shop.heroSubnote || (shop.deliveryArea ? `Доставка: ${shop.deliveryArea}` : 'Быстрая доставка')
  const heroImg = shop.heroImage || '/images/hero-plov.jpg'

  return (
    <header className="hero-shell">
      <div className="hero-bg-wrap" aria-hidden="true">
        <img
          src={heroImg}
          alt=""
          className="hero-bg-img"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
        <div className="hero-bg-scrim" />
      </div>

      <div className="hero-content">
        {/* Верхняя бренд-строка */}
        <div className="brand-bar">
          <div className="brand-left">
            <div className="brand-logo-row">
              <ChefBrandIcon className="brand-emblem" />
              <h1 className="brand-name">{shop.name}</h1>
            </div>
            {shop.tagline && (
              <div className="brand-subrow">
                <span className="gold-rule" aria-hidden="true" />
                <p className="brand-subtitle">{shop.tagline}</p>
                <span className="gold-rule" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="brand-actions">
            {showAdminShortcut && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="header-admin-btn"
                aria-label="Открыть админ-панель"
                title="Открыть админ-панель"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
            {waPhone && (
              <button type="button" onClick={handleWhatsApp} className="wa-top-pill">
                <span className="wa-top-badge" aria-hidden="true">
                  <WhatsAppIcon className="w-5 h-5" />
                </span>
                <span className="wa-top-label">
                  Заказать
                  <br />в WhatsApp
                </span>
                <ChevronRight className="w-4 h-4 wa-top-chevron" />
              </button>
            )}
          </div>
        </div>

        {/* Главный заголовок Hero */}
        <div className="hero-copy">
          <p className="hero-kicker">{heroTitle}</p>
          <div className="hero-highlight-wrap">
            <span className="hero-highlight">{heroHighlight}</span>
            <BrushUnderline className="hero-brush" />
          </div>
          <p className="hero-lead">{heroSubtitle}</p>
          <p className="hero-sublead">{heroSubnote}</p>
        </div>

        {/* Три преимущества */}
        <ul className="hero-perks" aria-label="Преимущества ресторана">
          <li>
            <ClocheIcon className="w-5 h-5 hero-perk-icon" />
            <span>Быстро</span>
          </li>
          <li>
            <Gem className="w-5 h-5 hero-perk-icon" strokeWidth={1.6} />
            <span>Качество</span>
          </li>
          <li>
            <Heart className="w-5 h-5 hero-perk-icon" strokeWidth={1.6} />
            <span>С любовью</span>
          </li>
        </ul>
      </div>
    </header>
  )
}
