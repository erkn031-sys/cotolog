import React from 'react'
import { ChevronRight, Gift, Lock, ShieldCheck } from 'lucide-react'
import { cleanWhatsApp } from '../utils/format'
import { GiftBoxArt, WhatsAppIcon } from './Icons'

export function PromoAndCta({ shop, cartCount = 0, onOpenCart, onOpenPromo, onOpenAdmin }) {
  const waPhone = cleanWhatsApp(shop.whatsapp)
  const bonusTitle = shop.bonusTitle || 'Бонусы с каждого заказа'
  const bonusSubtitle = shop.bonusSubtitle || 'Тратьте на любимые блюда!'
  const footerQuote = shop.footerQuote || `${shop.name} — вкус, который объединяет`

  const handlePrimaryWa = () => {
    if (cartCount > 0 && onOpenCart) {
      onOpenCart()
      return
    }
    if (!waPhone) return
    const text = encodeURIComponent(`Здравствуйте! Хочу оформить заказ в «${shop.name}».`)
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="promo-cta-wrap">
      {/* Баннер бонусов */}
      <button type="button" onClick={onOpenPromo} className="bonus-banner">
        <div className="bonus-left">
          <span className="bonus-icon-badge" aria-hidden="true">
            <Gift className="w-6 h-6" strokeWidth={1.8} />
          </span>
          <div className="bonus-text">
            <strong className="bonus-title">{bonusTitle}</strong>
            <span className="bonus-sub">{bonusSubtitle}</span>
          </div>
        </div>
        <GiftBoxArt className="bonus-art" />
      </button>

      {/* Главная зелёная кнопка WhatsApp */}
      {waPhone && (
        <div className="wa-cta-block">
          <button type="button" onClick={handlePrimaryWa} className="wa-main-btn">
            <span className="wa-main-left">
              <WhatsAppIcon className="w-6 h-6" />
              <span>{cartCount > 0 ? `Оформить в WhatsApp (${cartCount})` : 'Перейти в WhatsApp'}</span>
            </span>
            <ChevronRight className="w-5 h-5 wa-main-chevron" />
          </button>

          <p className="trust-note">
            <ShieldCheck className="w-4 h-4" />
            <span>Безопасный заказ</span>
          </p>
        </div>
      )}

      {/* Фирменная цитата + скрытый вход в админку */}
      <footer className="lux-footer">
        <div className="footer-quote-row">
          <span className="gold-rule" aria-hidden="true" />
          <p className="footer-quote">
            {footerQuote} <span aria-hidden="true">❤️</span>
          </p>
          <span className="gold-rule" aria-hidden="true" />
        </div>

        <button type="button" onClick={onOpenAdmin} className="shop-admin-link">
          <Lock className="w-3.5 h-3.5" />
          Управление меню
        </button>
      </footer>
    </section>
  )
}
