import React from 'react'
import { Clock, MapPin, MessageCircle, Settings } from 'lucide-react'
import { cleanWhatsApp } from '../utils/format'

export function ShopHeader({ shop, showAdminShortcut, onOpenAdmin }) {
  const waPhone = cleanWhatsApp(shop.whatsapp)

  const handleWhatsApp = () => {
    if (!waPhone) return
    const text = encodeURIComponent(`Здравствуйте! Хочу сделать заказ из ${shop.name}.`)
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <header className="shop-head">
      <div className="shop-head-inner">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="shop-name">{shop.name}</h1>
            {shop.tagline && <p className="shop-tagline">{shop.tagline}</p>}
          </div>
          <div className="flex items-center gap-2 flex-none">
            {showAdminShortcut && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="shop-chat"
                aria-label="Открыть админ-панель"
                title="Открыть админ-панель"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}
            {waPhone && (
              <button type="button" onClick={handleWhatsApp} className="shop-chat" aria-label="Написать в WhatsApp">
                <MessageCircle className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
        <ul className="shop-facts">
          {shop.deliveryArea && (
            <li>
              <MapPin className="w-4 h-4 flex-none" />
              {shop.deliveryArea}
            </li>
          )}
          {shop.workingHours && (
            <li>
              <Clock className="w-4 h-4 flex-none" />
              {shop.workingHours}
            </li>
          )}
        </ul>
      </div>
    </header>
  )
}
