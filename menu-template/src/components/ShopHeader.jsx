import React from 'react'
import { Clock, MapPin, MessageCircle } from 'lucide-react'

export function ShopHeader({ shop }) {
  const handleWhatsApp = () => {
    const text = encodeURIComponent(`Здравствуйте! Хочу сделать заказ из ${shop.name}.`)
    window.open(`https://wa.me/${shop.whatsapp}?text=${text}`, '_blank')
  }

  return (
    <header className="shop-head">
      <div className="flex items-start justify-between gap-3">
        <h1 className="shop-name">{shop.name}</h1>
        <button type="button" onClick={handleWhatsApp} className="shop-chat" aria-label="Написать в WhatsApp">
          <MessageCircle className="w-6 h-6" />
        </button>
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
    </header>
  )
}
