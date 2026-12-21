import React, { useState } from 'react'
import { User, Phone, MapPin, CreditCard, MessageSquare } from 'lucide-react'

export function CheckoutForm({ customerInfo, onCustomerChange, deliveryType, onDeliveryTypeChange }) {
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const validate = () => {
    const newErrors = {}
    if (!customerInfo.name?.trim()) newErrors.name = 'Введите имя'
    if (!customerInfo.phone?.trim()) newErrors.phone = 'Введите телефон'
    else if (!/^\+?7\s?\(\d{3}\)\s?\d{3}[- ]?\d{2}[- ]?\d{2}$/.test(customerInfo.phone)) {
      newErrors.phone = 'Некорректный номер'
    }
    if (deliveryType === 'delivery' && !customerInfo.address?.trim()) {
      newErrors.address = 'Введите адрес'
    }
    return newErrors
  }

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleChange = (field, value) => {
    setCustomerInfo((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => { const next = { ...prev }; delete next[field]; return next })
    }
  }

  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, '')
    if (digits.length === 0) return ''
    if (digits.length <= 1) return '+'
    if (digits.length <= 4) return `+7 (${digits.slice(1)}`
    if (digits.length <= 7) return `+7 (${digits.slice(1, 4)}) ${digits.slice(4)}`
    if (digits.length <= 9) return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`
    return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`
  }

  const showError = (field) => touched[field] && errors[field]

  return (
    <form className="space-y-4">
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">
          <User className="w-3 h-3" /> Имя
        </label>
        <input
          type="text"
          placeholder="Как вас зовут?"
          value={customerInfo.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => handleBlur('name')}
          className={`w-full px-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm ${
            showError('name') ? 'border-red-500 ring-2 ring-red-200' : 'border-gray-200'
          }`}
        />
        {showError('name') && (
          <p className="text-xs text-red-600">{errors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">
          <Phone className="w-3 h-3" /> Телефон
        </label>
        <input
          type="tel"
          placeholder="+7 (___) ___-__-__"
          value={customerInfo.phone || ''}
          onChange={(e) => handleChange('phone', formatPhone(e.target.value))}
          onBlur={() => handleBlur('phone')}
          className={`w-full px-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm ${
            showError('phone') ? 'border-red-500 ring-2 ring-red-200' : 'border-gray-200'
          }`}
        />
        {showError('phone') && (
          <p className="text-xs text-red-600">{errors.phone}</p>
        )}
      </div>

      {deliveryType === 'delivery' && (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">
            <MapPin className="w-3 h-3" /> Адрес доставки
          </label>
          <input
            type="text"
            placeholder="Улица, дом, кв/подъезд"
            value={customerInfo.address || ''}
            onChange={(e) => handleChange('address', e.target.value)}
            onBlur={() => handleBlur('address')}
            className={`w-full px-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm ${
              showError('address') ? 'border-red-500 ring-2 ring-red-200' : 'border-gray-200'
            }`}
          />
          {showError('address') && (
            <p className="text-xs text-red-600">{errors.address}</p>
          )}
        </div>
      )}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">
          <CreditCard className="w-3 h-3" /> Способ оплаты
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleChange('payment', 'kaspi')}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
              customerInfo.payment === 'kaspi'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-200'
                : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
            }`}
          >
            Kaspi QR / перевод
          </button>
          <button
            onClick={() => handleChange('payment', 'cash')}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
              customerInfo.payment === 'cash'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-200'
                : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
            }`}
          >
            Наличные
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">
          <MessageSquare className="w-3 h-3" /> Комментарий к заказу
        </label>
        <textarea
          placeholder="Например: приборы, без лука, позвонить за 10 минут"
          value={customerInfo.comment || ''}
          onChange={(e) => handleChange('comment', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm resize-none"
        />
      </div>
    </form>
  )
}