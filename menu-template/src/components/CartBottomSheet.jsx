import React, { useState } from 'react'
import { ArrowLeft, CheckCircle2, Loader2, Phone, MapPin, Clock } from 'lucide-react'
import { BottomSheet } from './BottomSheet'
import { CartItem } from './CartItem'
import { CheckoutForm } from './CheckoutForm'

export function CartBottomSheet({
  isOpen,
  onClose,
  cart,
  customerInfo,
  setCustomer,
  subtotal,
  deliveryFee,
  freeDeliveryFrom,
  deliveryType,
  onDeliveryTypeChange,
  shop,
  onCheckout,
}) {
  const [step, setStep] = useState('cart')
  const [submitting, setSubmitting] = useState(false)

  const itemCount = Object.values(cart).reduce((sum, item) => sum + item.qty, 0)
  const deliveryCost = deliveryType === 'pickup' ? 0 : deliveryFee
  const isFreeDelivery = subtotal >= freeDeliveryFrom && deliveryType === 'delivery'
  const finalDelivery = isFreeDelivery ? 0 : deliveryCost
  const total = subtotal + finalDelivery

  const progress = freeDeliveryFrom ? Math.min((subtotal / freeDeliveryFrom) * 100, 100) : 100

  const handleCheckout = () => {
    setCustomer(customerInfo)
    setStep('checkout')
  }

  const handleBack = () => setStep('cart')

  const handleWhatsAppOrder = (e) => {
    e.preventDefault()
    setSubmitting(true)
    const itemsList = Object.values(cart)
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} × ${item.qty} — ${(item.price * item.qty).toLocaleString('ru-RU')} ₸`
      )
      .join('\n')

    const deliveryLabel = deliveryType === 'delivery' ? 'Доставка' : 'Самовывоз'
    const deliveryText =
      deliveryType === 'pickup'
        ? 'Бесплатно'
        : isFreeDelivery
        ? 'Бесплатно'
        : `${deliveryFee.toLocaleString('ru-RU')} ₸`

    const paymentLabel =
      customerInfo.payment === 'kaspi' ? 'Kaspi QR / перевод' : 'Наличные'

    const message = `Новый заказ — ${shop.name}\n\nСостав заказа:\n${itemsList}\n\nДоставка: ${deliveryText}\nИТОГО: ${total.toLocaleString('ru-RU')} ₸\n\nСпособ получения: ${deliveryLabel}\nАдрес: ${customerInfo.address || '—'}\nИмя: ${customerInfo.name}\nТелефон: ${customerInfo.phone}\nОплата: ${paymentLabel}\nКомментарий: ${customerInfo.comment || '—'}`

    const url = `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`

    setTimeout(() => {
      window.open(url, '_blank')
      setSubmitting(false)
    }, 500)
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'KZT',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={step === 'cart' ? 'Корзина' : 'Оформление заказа'}>
      {step === 'cart' ? (
        <>
          {Object.entries(cart).length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 8a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-gray-500 text-sm">Корзина пуста</p>
              <p className="text-xs text-gray-400 mt-1">Добавьте блюда из меню</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {Object.entries(cart).map(([id, item]) => (
                  <CartItem
                    key={id}
                    item={{ ...item, id }}
                    onUpdate={(itemId, delta) => {
                      onCheckout(itemId, delta)
                    }}
                    onRemove={(itemId) => {
                      onCheckout(itemId, -999)
                    }}
                  />
                ))}
              </div>
              {freeDeliveryFrom && subtotal < freeDeliveryFrom && deliveryType === 'delivery' && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-2 text-xs font-semibold text-blue-800">
                    <span>До бесплатной доставки</span>
                    <span>
                      {(freeDeliveryFrom - subtotal).toLocaleString('ru-RU')} ₸
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-blue-600 mt-1 text-center">
                    Добавьте ещё на {(freeDeliveryFrom - subtotal).toLocaleString('ru-RU')} ₸ для бесплатной доставки
                  </p>
                </div>
              )}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">Способ получения</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => onDeliveryTypeChange('delivery')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        deliveryType === 'delivery'
                          ? 'bg-white shadow-sm border border-gray-200 text-gray-900'
                          : 'bg-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      Доставка
                    </button>
                    <button
                      onClick={() => onDeliveryTypeChange('pickup')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        deliveryType === 'pickup'
                          ? 'bg-white shadow-sm border border-gray-200 text-gray-900'
                          : 'bg-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      Самовывоз
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500">Подытог</p>
                    <p className="font-bold text-sm text-gray-900">{formatPrice(subtotal)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Доставка</p>
                    <p className="font-bold text-sm">
                      {isFreeDelivery
                        ? 'Бесплатно'
                        : deliveryType === 'pickup'
                        ? 'Бесплатно'
                        : formatPrice(deliveryFee)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-3">
                  <span className="font-bold text-lg text-gray-900">ИТОГО</span>
                  <span className="font-bold text-lg text-indigo-600">{formatPrice(total)}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="mt-5 w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Оформить заказ
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <CheckoutForm
            customerInfo={customerInfo}
            onCustomerChange={setCustomer}
            deliveryType={deliveryType}
            onDeliveryTypeChange={onDeliveryTypeChange}
          />
          <div className="pt-4 border-t border-gray-100">
            <button
              onClick={handleWhatsAppOrder}
              disabled={submitting}
              className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Отправка...
                </>
              ) : (
                <>
                  <Phone className="w-4 h-4" /> Заказать в WhatsApp
                </>
              )}
            </button>
            <button
              onClick={handleBack}
              className="w-full mt-2 bg-white text-gray-700 py-2.5 rounded-xl font-semibold text-sm border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Вернуться в корзину
            </button>
          </div>
        </>
      )}
    </BottomSheet>
  )
}