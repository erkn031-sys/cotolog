import React from 'react'
import { Phone, Clock, MapPin } from 'lucide-react'

export function ShopHeader({ shop }) {
  const accent = shop.theme.accent

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Здравствуйте! Хочу сделать заказ из ${shop.name}.`
    )
    window.open(`https://wa.me/${shop.whatsapp}?text=${text}`, '_blank')
  }

  const WhatsAppIcon = () => (
    <svg
      className="w-5 h-5"
      style={{ color: '#25d366' }}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 10h.01M12 10h.01M16 10h.01M9 16.5c-2.676 0-5.25-1.079-5.25-2.43s2.574-2.43 5.25-2.43 5.25 1.079 5.25 2.43-2.574 2.43-5.25 2.43zm0-1.5c2.676 0 5.25 1.079 5.25 2.43s-2.574 2.43-5.25 2.43-5.25-1.079-5.25-2.43 2.574-2.43 5.25-2.43z"
      />
    </svg>
  )

  return (
    <header className="px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm shadow-sm"
          style={{ backgroundColor: accent + '1a', color: accent }}
        >
          {shop.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold leading-tight text-gray-900">
            {shop.name}
          </h1>
          <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
            <MapPin className="w-3 h-3" />
            <span>{shop.deliveryArea}</span>
            <span className="mx-1">•</span>
            <Clock className="w-3 h-3" />
            <span>{shop.workingHours}</span>
          </div>
        </div>
        <button
          onClick={handleWhatsApp}
          className={`p-2.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors border border-transparent`}
          aria-label="WhatsApp"
          title="Написать в WhatsApp"
        >
          <WhatsAppIcon />
        </button>
      </div>
    </header>
  )
}