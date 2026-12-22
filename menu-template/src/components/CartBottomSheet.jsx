import React, { useEffect, useState } from 'react'
import { MessageCircle, ShoppingBag } from 'lucide-react'
import { BottomSheet } from './BottomSheet'
import { CartItem } from './CartItem'
import { CheckoutForm, getOrderErrors } from './CheckoutForm'
import { tenge } from './format'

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
  const [showErrors, setShowErrors] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!isOpen) setSent(false)
  }, [isOpen])

  const lines = Object.entries(cart)
  const view = lines.length === 0 ? 'cart' : step
  const deliveryCost = deliveryType === 'pickup' ? 0 : deliveryFee
  const isFreeDelivery = subtotal >= freeDeliveryFrom && deliveryType === 'delivery'
  const finalDelivery = isFreeDelivery ? 0 : deliveryCost
  const total = subtotal + finalDelivery

  const showProgress = freeDeliveryFrom > 0 && deliveryType === 'delivery'
  const left = freeDeliveryFrom - subtotal
  const progress = showProgress ? Math.min((subtotal / freeDeliveryFrom) * 100, 100) : 0

  const sendOrder = () => {
    const errors = getOrderErrors(customerInfo, deliveryType)
    const firstError = Object.keys(errors)[0]
    if (firstError) {
      setShowErrors(true)
      document.getElementById(`order-${firstError}`)?.focus()
      return
    }

    const itemsList = Object.values(cart)
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} × ${item.qty} — ${(item.price * item.qty).toLocaleString('ru-RU')} ₸`
      )
      .join('\n')

    const deliveryLabel = deliveryType === 'delivery' ? 'Доставка' : 'Самовывоз'
    const deliveryText =
      deliveryType === 'pickup' || isFreeDelivery ? 'Бесплатно' : `${deliveryFee.toLocaleString('ru-RU')} ₸`
    const paymentLabel = customerInfo.payment === 'kaspi' ? 'Kaspi QR / перевод' : 'Наличные'
    const address = deliveryType === 'delivery' ? customerInfo.address : '—'

    const message = `Новый заказ — ${shop.name}\n\nСостав заказа:\n${itemsList}\n\nДоставка: ${deliveryText}\nИТОГО: ${total.toLocaleString('ru-RU')} ₸\n\nСпособ получения: ${deliveryLabel}\nАдрес: ${address}\nИмя: ${customerInfo.name}\nТелефон: ${customerInfo.phone}\nОплата: ${paymentLabel}\nКомментарий: ${customerInfo.comment || '—'}`

    const url = `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`

    // открываем сразу по нажатию: с задержкой iPhone блокирует новое окно
    const opened = window.open(url, '_blank')
    if (opened) opened.opener = null
    else window.location.href = url
    setSent(true)
  }

  const receipt = (
    <div className="receipt">
      <div className="receipt-row">
        <span>Блюда</span>
        <i />
        <span>{tenge(subtotal)}</span>
      </div>
      <div className="receipt-row">
        <span>{deliveryType === 'pickup' ? 'Самовывоз' : 'Доставка'}</span>
        <i />
        <span>{finalDelivery === 0 ? 'Бесплатно' : tenge(finalDelivery)}</span>
      </div>
      <div className="receipt-row is-total">
        <span>Итого</span>
        <i style={{ borderBottom: 0 }} />
        <span>{tenge(total)}</span>
      </div>
    </div>
  )

  let footer = null
  if (view === 'checkout') {
    footer = (
      <>
        <button type="button" onClick={sendOrder} className="cta">
          <span className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Заказать в WhatsApp
          </span>
          <span>{tenge(total)}</span>
        </button>
        <p className="foot-note" aria-live="polite">
          {sent
            ? 'WhatsApp открыт. Заказ уйдёт, когда вы нажмёте там «Отправить».'
            : 'Откроется чат с готовым сообщением, останется отправить.'}
        </p>
      </>
    )
  } else if (lines.length > 0) {
    footer = (
      <button type="button" onClick={() => setStep('checkout')} className="cta">
        <span>Оформить заказ</span>
        <span>{tenge(total)}</span>
      </button>
    )
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={view === 'cart' ? 'Ваш заказ' : 'Оформление'}
      onBack={view === 'checkout' ? () => setStep('cart') : undefined}
      footer={footer}
    >
      {view === 'checkout' ? (
        <>
          <CheckoutForm
            customerInfo={customerInfo}
            onCustomerChange={setCustomer}
            deliveryType={deliveryType}
            onDeliveryTypeChange={onDeliveryTypeChange}
            showErrors={showErrors}
          />
          {receipt}
        </>
      ) : lines.length === 0 ? (
        <div className="empty">
          <ShoppingBag className="w-10 h-10 mb-2" />
          <strong>Корзина пуста</strong>
          <p>Добавьте блюда из меню.</p>
          <button type="button" onClick={onClose} className="btn-primary mt-4">
            Открыть меню
          </button>
        </div>
      ) : (
        <>
          <div className="panel">
            {lines.map(([id, item]) => (
              <CartItem
                key={id}
                item={{ ...item, id }}
                onUpdate={(itemId, delta) => onCheckout(itemId, delta)}
                onRemove={(itemId) => onCheckout(itemId, -999)}
              />
            ))}
          </div>

          <div className="seg">
            <button type="button" aria-pressed={deliveryType === 'delivery'} onClick={() => onDeliveryTypeChange('delivery')}>
              Доставка
            </button>
            <button type="button" aria-pressed={deliveryType === 'pickup'} onClick={() => onDeliveryTypeChange('pickup')}>
              Самовывоз
            </button>
          </div>

          {showProgress && (
            <div className="free">
              {left > 0 ? `До бесплатной доставки осталось ${tenge(left)}` : 'Доставка для этого заказа бесплатная'}
              <div className="free-track">
                <div className="free-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {receipt}
        </>
      )}
    </BottomSheet>
  )
}
