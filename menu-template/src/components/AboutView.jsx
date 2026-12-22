import React from 'react'
import { Bike, ChevronLeft, Clock, CreditCard, Lock, MapPin } from 'lucide-react'
import { cleanWhatsApp, formatPrice } from '../utils/format'
import { ChefBrandIcon, WhatsAppIcon } from './Icons'

export function AboutView({ shop, onBack, onOpenAdmin }) {
  const waPhone = cleanWhatsApp(shop.whatsapp)
  const currency = shop.currency || '₸'

  const openWa = () => {
    if (!waPhone) return
    const text = encodeURIComponent(`Здравствуйте! Вопрос по заказу в «${shop.name}».`)
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="screen-pane">
      <header className="locked-header">
        <div className="top-bar">
          <button type="button" onClick={onBack} className="top-icon-btn" aria-label="Назад">
            <ChevronLeft className="w-5 h-5" strokeWidth={1.9} />
          </button>
          <h1 className="top-screen-title">О нас</h1>
          <span className="w-10" aria-hidden="true" />
        </div>
      </header>

      <main className="scroll-body">
        <div className="about-content">
          <div className="about-hero-card">
            <ChefBrandIcon className="w-12 h-12" style={{ color: 'var(--brand)' }} />
            <h2 className="about-name">{shop.name}</h2>
            {shop.tagline && <p className="about-sub">{shop.tagline}</p>}
            <p className="about-desc">
              Готовим свежие восточные блюда по домашним рецептам — без спешки, из отборных продуктов, с тёплой заботой и аккуратной доставкой.
            </p>
          </div>

          <div className="about-list">
            {shop.workingHours && (
              <div className="about-row">
                <Clock className="w-5 h-5 about-row-icon" strokeWidth={1.7} />
                <div>
                  <p className="about-row-label">Время работы</p>
                  <p className="about-row-val">Ежедневно, {shop.workingHours}</p>
                </div>
              </div>
            )}

            <div className="about-row">
              <Bike className="w-5 h-5 about-row-icon" strokeWidth={1.7} />
              <div>
                <p className="about-row-label">Доставка {shop.deliveryArea ? `(${shop.deliveryArea})` : ''}</p>
                <p className="about-row-val">
                  {shop.deliveryFee > 0 ? formatPrice(shop.deliveryFee, currency) : 'Бесплатно'}
                  {shop.freeDeliveryFrom > 0
                    ? ` · бесплатно от ${formatPrice(shop.freeDeliveryFrom, currency)}`
                    : ''}
                </p>
              </div>
            </div>

            {shop.address && (
              <div className="about-row">
                <MapPin className="w-5 h-5 about-row-icon" strokeWidth={1.7} />
                <div>
                  <p className="about-row-label">Адрес и самовывоз</p>
                  <p className="about-row-val">{shop.address}</p>
                </div>
              </div>
            )}

            <div className="about-row">
              <CreditCard className="w-5 h-5 about-row-icon" strokeWidth={1.7} />
              <div>
                <p className="about-row-label">Способы оплаты</p>
                <p className="about-row-val">Kaspi QR / перевод или наличные</p>
              </div>
            </div>
          </div>

          {waPhone && (
            <button type="button" onClick={openWa} className="calm-primary-btn w-full">
              <WhatsAppIcon className="w-5 h-5" />
              <span>Написать в WhatsApp</span>
            </button>
          )}

          <button type="button" onClick={onOpenAdmin} className="about-admin-btn">
            <Lock className="w-3.5 h-3.5" />
            <span>Управление меню</span>
          </button>
        </div>
      </main>
    </div>
  )
}
