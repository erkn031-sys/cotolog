import React, { useEffect, useState } from 'react'
import { MapPin, ShoppingBag, Trash2 } from 'lucide-react'
import { WhatsAppIcon } from './Icons'
import { BottomSheet } from './BottomSheet'
import { CartItem } from './CartItem'
import { CheckoutForm, getOrderErrors } from './CheckoutForm'
import { cleanWhatsApp, formatPrice } from '../utils/format'

export function CartBottomSheet({
  isOpen,
  onClose,
  cart,
  customerInfo,
  setCustomer,
  subtotal,
  deliveryFee,
  freeDeliveryFrom,
  minOrder = 0,
  deliveryType,
  onDeliveryTypeChange,
  shop,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const [step, setStep] = useState('cart')
  const [showErrors, setShowErrors] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setSent(false)
      setStep('cart')
    }
  }, [isOpen])

  const currency = shop.currency || '₸'
  const lines = Object.entries(cart)
  const view = lines.length === 0 ? 'cart' : step
  const deliveryCost = deliveryType === 'pickup' ? 0 : deliveryFee
  const isFreeDelivery = freeDeliveryFrom > 0 && subtotal >= freeDeliveryFrom && deliveryType === 'delivery'
  const finalDelivery = isFreeDelivery ? 0 : deliveryCost
  const total = subtotal + finalDelivery

  const belowMinOrder = deliveryType === 'delivery' && minOrder > 0 && subtotal < minOrder
  const minOrderLeft = Math.max(0, minOrder - subtotal)

  const showProgress = freeDeliveryFrom > 0 && deliveryType === 'delivery' && !belowMinOrder
  const left = freeDeliveryFrom - subtotal
  const progress = showProgress ? Math.min((subtotal / freeDeliveryFrom) * 100, 100) : 0

  const waPhone = cleanWhatsApp(shop.whatsapp)

  const sendOrder = () => {
    if (belowMinOrder) return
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
          `${index + 1}. ${item.name} × ${item.qty} — ${(item.price * item.qty).toLocaleString('ru-RU')} ${currency}`
      )
      .join('\n')

    const deliveryLabel = deliveryType === 'delivery' ? 'Доставка' : 'Самовывоз'
    const deliveryText =
      deliveryType === 'pickup' || isFreeDelivery
        ? 'Бесплатно'
        : `${deliveryFee.toLocaleString('ru-RU')} ${currency}`
    const paymentLabel = customerInfo.payment === 'kaspi' ? 'Kaspi QR / перевод' : 'Наличные'
    const address = deliveryType === 'delivery' ? customerInfo.address : (shop.address || 'Самовывоз')

    const message = `Новый заказ — ${shop.name}\n\nСостав заказа:\n${itemsList}\n\nДоставка: ${deliveryText}\nИТОГО: ${total.toLocaleString('ru-RU')} ${currency}\n\nСпособ получения: ${deliveryLabel}\nАдрес: ${address}\nИмя: ${customerInfo.name}\nТелефон: ${customerInfo.phone}\nОплата: ${paymentLabel}\nКомментарий: ${customerInfo.comment || '—'}`

    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`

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
        <span>{formatPrice(subtotal, currency)}</span>
      </div>
      <div className="receipt-row">
        <span>{deliveryType === 'pickup' ? 'Самовывоз' : 'Доставка'}</span>
        <i />
        <span>{finalDelivery === 0 ? 'Бесплатно' : formatPrice(finalDelivery, currency)}</span>
      </div>
      <div className="receipt-row is-total">
        <span>Итого</span>
        <i style={{ borderBottom: 0 }} />
        <span>{formatPrice(total, currency)}</span>
      </div>
    </div>
  )

  let footer = null
  if (view === 'checkout') {
    footer = (
      <>
        <button
          type="button"
          onClick={sendOrder}
          disabled={belowMinOrder || !waPhone}
          className="cta cta--wa"
          style={belowMinOrder || !waPhone ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
        >
          <span className="flex items-center gap-2">
            <WhatsAppIcon className="w-5 h-5" />
            {!waPhone ? 'WhatsApp не указан' : 'Заказать в WhatsApp'}
          </span>
          <span>{formatPrice(total, currency)}</span>
        </button>
        {sent ? (
          <div className="mt-2 flex items-center justify-between gap-2 text-xs px-1" aria-live="polite">
            <span style={{ color: 'var(--muted)' }}>
              WhatsApp открыт — нажмите «Отправить» в чате.
            </span>
            <button
              type="button"
              onClick={() => {
                onClearCart()
                onClose()
              }}
              className="font-semibold underline flex-none"
              style={{ color: 'var(--focus)' }}
            >
              Очистить корзину
            </button>
          </div>
        ) : (
          <p className="foot-note" aria-live="polite">
            Откроется чат с готовым сообщением, останется отправить.
          </p>
        )}
      </>
    )
  } else if (lines.length > 0) {
    footer = (
      <>
        <button
          type="button"
          onClick={() => setStep('checkout')}
          disabled={belowMinOrder}
          className="cta"
          style={belowMinOrder ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
        >
          <span>
            {belowMinOrder
              ? `Добавьте ещё на ${formatPrice(minOrderLeft, currency)}`
              : 'Оформить заказ'}
          </span>
          <span>{formatPrice(total, currency)}</span>
        </button>
      </>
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
          {deliveryType === 'pickup' && shop.address && (
            <div className="panel p-3.5 flex items-start gap-2.5 text-sm">
              <MapPin className="w-4 h-4 mt-0.5 flex-none" style={{ color: 'var(--focus)' }} />
              <div>
                <p className="font-semibold">Адрес самовывоза</p>
                <p style={{ color: 'var(--muted)' }}>{shop.address}</p>
              </div>
            </div>
          )}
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
          <div className="flex justify-end px-1">
            <button
              type="button"
              onClick={onClearCart}
              className="inline-flex items-center gap-1.5 text-xs font-semibold py-1 px-2 rounded-lg"
              style={{ color: 'var(--muted)' }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Очистить корзину
            </button>
          </div>

          <div className="panel">
            {lines.map(([id, item]) => (
              <CartItem
                key={id}
                item={{ ...item, id }}
                currency={currency}
                onUpdate={onUpdateQty}
                onRemove={onRemoveItem}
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

          {deliveryType === 'pickup' && shop.address && (
            <div className="panel p-3.5 flex items-start gap-2.5 text-sm">
              <MapPin className="w-4 h-4 mt-0.5 flex-none" style={{ color: 'var(--focus)' }} />
              <div>
                <p className="font-semibold">Самовывоз по адресу</p>
                <p style={{ color: 'var(--muted)' }}>{shop.address}</p>
              </div>
            </div>
          )}

          {belowMinOrder && (
            <div className="free" style={{ color: 'var(--danger)' }}>
              Минимальный заказ для доставки — {formatPrice(minOrder, currency)}. Добавьте ещё на{' '}
              {formatPrice(minOrderLeft, currency)} или выберите самовывоз.
            </div>
          )}

          {showProgress && (
            <div className="free">
              {left > 0
                ? `До бесплатной доставки осталось ${formatPrice(left, currency)}`
                : 'Доставка для этого заказа бесплатная'}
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
