import React from 'react'
import { ArrowRight, Bike, Clock, Heart, Menu, Phone, Utensils } from 'lucide-react'
import { ChefBrandIcon } from './Icons'

function EasternSkyline() {
  return (
    <svg
      viewBox="0 0 400 72"
      preserveAspectRatio="none"
      className="home-skyline"
      aria-hidden="true"
    >
      <path
        d="M0 72V50h14V24l4-10 4 10v26h18c0-9 7-16 16-16s16 7 16 16h16V38c0-14 14-24 28-28 14 4 28 14 28 28v12h14V20l3-9 3 9v30h24c2-11 11-18 22-18s20 7 22 18h20V34c0-13 13-22 26-26 13 4 26 13 26 26v16h16V26l3.5-10 3.5 10v24h18c1-8 8-14 16-14s15 6 16 14h19v22H0Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function HomeView({ shop, onGoMenu, onOpenDrawer, onOpenInfo }) {
  const heroImg = shop.heroImage || '/images/hero-plov.jpg'
  const heroTitle = shop.heroTitle || 'Настоящая'
  const heroHighlight = shop.heroHighlight || 'восточная кухня'
  const heroSubtitle = shop.heroSubtitle || 'Быстро • Вкусно • С душой'
  const hoursLabel = shop.workingHours
    ? `Работаем\n${shop.workingHours.replace(/\s*[—–-]\s*/, ' — ')}`
    : 'Работаем\n10:00 — 23:00'

  return (
    <div className="screen-pane home-screen">
      {/* Атмосферное фото блюда на фоне */}
      <div className="home-bg" aria-hidden="true">
        <img
          src={heroImg}
          alt=""
          className="home-bg-img"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
        <div className="home-bg-scrim" />
      </div>

      {/* Верхняя шапка */}
      <header className="home-header">
        <div className="home-brand">
          <ChefBrandIcon className="home-emblem" />
          <div className="home-brand-text">
            <h1 className="home-title">{shop.name}</h1>
            {shop.tagline && (
              <p className="home-tagline">
                {shop.tagline} <Heart className="w-3 h-3 inline -mt-0.5 opacity-80" strokeWidth={1.8} />
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenDrawer}
          className="calm-circle-btn"
          aria-label="Открыть меню навигации"
        >
          <Menu className="w-5 h-5" strokeWidth={1.8} />
        </button>
      </header>

      {/* Центральный спокойный Hero */}
      <div className="home-spacer" />

      <div className="home-hero-block">
        <p className="home-hero-heading">
          {heroTitle}
          <br />
          {heroHighlight}
        </p>
        <p className="home-hero-sub">{heroSubtitle}</p>

        <button type="button" onClick={onGoMenu} className="calm-primary-btn home-cta">
          <Utensils className="w-4 h-4" strokeWidth={2} />
          <span>Перейти к меню</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      {/* Нижние 3 спокойные карточки */}
      <div className="home-bottom-zone">
        <EasternSkyline />
        <div className="home-info-row">
          <button type="button" onClick={() => onOpenInfo('delivery')} className="home-info-card">
            <Bike className="w-5 h-5 home-info-icon" strokeWidth={1.7} />
            <span>Доставка</span>
          </button>

          <button type="button" onClick={() => onOpenInfo('hours')} className="home-info-card">
            <Clock className="w-5 h-5 home-info-icon" strokeWidth={1.7} />
            <span className="whitespace-pre-line">{hoursLabel}</span>
          </button>

          <button type="button" onClick={() => onOpenInfo('contacts')} className="home-info-card">
            <Phone className="w-5 h-5 home-info-icon" strokeWidth={1.7} />
            <span>Контакты</span>
          </button>
        </div>
      </div>
    </div>
  )
}
