import React, { useState } from 'react'
import { ChevronLeft, MapPin, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { CheckoutForm, getOrderErrors } from './CheckoutForm'
import { cleanWhatsApp, formatPrice } from '../utils/format'
import { WhatsAppIcon } from './Icons'

export function CartView({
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
  onBack,
  onGoMenu,
}) {
  const [step, setStep] = useState('cart') // 'cart' | 'checkout'
  const [showErrors, setShowErrors] = useState(false)
  const [sent, setSent] = useState(false)

  const currency = shop.currency || '₸'
  const lines = Object.entries(cart)
  const view = lines.length === 0 ? 'cart' : step
  const deliveryCost = deliveryType === 'pickup' ? 0 : deliveryFee
  const isFreeDelivery = freeDeliveryFrom > 0 && subtotal >= freeDeliveryFrom && deliveryType === 'delivery'
  const finalDelivery = lines.length === 0 ? 0 : isFreeDelivery ? 0 : deliveryCost
  const total = subtotal + finalDelivery

  const belowMinOrder = deliveryType === 'delivery' && minOrder > 0 && subtotal < minOrder
  const minOrderLeft = Math.max(0, minOrder - subtotal)
  const leftForFree = Math.max(0, freeDeliveryFrom - subtotal)
  const showFreeHint = freeDeliveryFrom > 0 && deliveryType === 'delivery' && !belowMinOrder && lines.length > 0

  const waPhone = cleanWhatsApp(shop.whatsapp)

  const sendOrder = () => {
    if (belowMinOrder || !waPhone) return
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
          `${index + 1}. ${item.name}${item.subtitle ? ` ${item.subtitle}` : ''} × ${item.qty} — ${(item.price * item.qty).toLocaleString('ru-RU')} ${currency}`
      )
      .join('\n')

    const deliveryLabel = deliveryType === 'delivery' ? 'Доставка' : 'Самовывоз'
    const deliveryText =
      deliveryType === 'pickup' || isFreeDelivery
        ? 'Бесплатно'
        : `${deliveryFee.toLocaleString('ru-RU')} ${currency}`
    const paymentLabel = customerInfo.payment === 'kaspi' ? 'Kaspi QR / перевод' : 'Наличные'
    const address = deliveryType === 'delivery' ? customerInfo.address : shop.address || 'Самовывоз'

    const message = `Новый заказ — ${shop.name}\n\nСостав заказа:\n${itemsList}\n\nДоставка: ${deliveryText}\nИТОГО: ${total.toLocaleString('ru-RU')} ${currency}\n\nСпособ получения: ${deliveryLabel}\nАдрес: ${address}\nИмя: ${customerInfo.name}\nТелефон: ${customerInfo.phone}\nОплата: ${paymentLabel}\nКомментарий: ${customerInfo.comment || '—'}`

    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`
    const opened = window.open(url, '_blank')
    if (opened) opened.opener = null
    else window.location.href = url
    setSent(true)
  }

  return (
    <div className="screen-pane">
      {/* Фиксированная шапка корзины */}
      <header className="locked-header">
        <div className="top-bar">
          <button
            type="button"
            onClick={() => {
              if (view === 'checkout') {
                setStep('cart')
              } else {
                onBack()
              }
            }}
            className="top-icon-btn"
            aria-label="Назад"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.9} />
          </button>

          <h1 className="top-screen-title">{view === 'checkout' ? 'Оформление' : 'Корзина'}</h1>

          {lines.length > 0 && view === 'cart' ? (
            <button
              type="button"
              onClick={onClearCart}
              className="top-icon-btn"
              aria-label="Очистить корзину"
              title="Очистить корзину"
            >
              <Trash2 className="w-5 h-5" strokeWidth={1.7} />
            </button>
          ) : (
            <span className="w-10" aria-hidden="true" />
          )}
        </div>
      </header>

      {/* Прокручиваемое содержимое */}
      <main className="scroll-body">
        {lines.length === 0 ? (
          <div className="empty cart-empty">
            <span className="empty-icon-ring">
              <ShoppingBag className="w-7 h-7" strokeWidth={1.6} />
            </span>
            <strong>Корзина пуста</strong>
            <p>Добавьте любимые блюда из меню — оформление займёт пару секунд.</p>
            <button type="button" onClick={onGoMenu} className="calm-primary-btn mt-4 px-7">
              Перейти к меню
            </button>
          </div>
        ) : view === 'cart' ? (
          <div className="cart-content">
            {/* Список товаров */}
            <div className="cart-cards">
              {lines.map(([id, item]) => (
                <div key={id} className="cart-line-card">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-line-img"
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                  )}
                  <div className="cart-line-info">
                    <h3 className="cart-line-name">{item.name}</h3>
                    {(item.subtitle || item.weight) && (
                      <p className="cart-line-sub">{item.subtitle || item.weight}</p>
                    )}
                    <div className="cart-line-row">
                      <span className="cart-line-price">{formatPrice(item.price * item.qty, currency)}</span>
                      <div className="calm-stepper">
                        <button
                          type="button"
                          onClick={() => (item.qty <= 1 ? onRemoveItem(id) : onUpdateQty(id, -1))}
                          aria-label={item.qty <= 1 ? `Удалить: ${item.name}` : `Меньше: ${item.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(id, 1)}
                          aria-label={`Ещё: ${item.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Переключатель Доставка / Самовывоз */}
            <div className="seg">
              <button
                type="button"
                aria-pressed={deliveryType === 'delivery'}
                onClick={() => onDeliveryTypeChange('delivery')}
              >
                Доставка
              </button>
              <button
                type="button"
                aria-pressed={deliveryType === 'pickup'}
                onClick={() => onDeliveryTypeChange('pickup')}
              >
                Самовывоз
              </button>
            </div>

            {deliveryType === 'pickup' && shop.address && (
              <div className="calm-note-card">
                <MapPin className="w-4 h-4 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
                <div>
                  <p className="text-sm font-semibold">Самовывоз по адресу</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    {shop.address}
                  </p>
                </div>
              </div>
            )}

            {belowMinOrder && (
              <p className="text-xs px-1 leading-relaxed" style={{ color: 'var(--danger)' }}>
                Минимальный заказ для доставки — {formatPrice(minOrder, currency)}. Добавьте ещё на{' '}
                {formatPrice(minOrderLeft, currency)} или выберите самовывоз.
              </p>
            )}

            {showFreeHint && (
              <div className="calm-free-box">
                <span className="text-xs" style={{ color: 'var(--muted)' }}>
                  {leftForFree > 0
                    ? `До бесплатной доставки: ${formatPrice(leftForFree, currency)}`
                    : 'Доставка для этого заказа бесплатная'}
                </span>
                <div className="free-track">
                  <div
                    className="free-fill"
                    style={{ width: `${Math.min((subtotal / freeDeliveryFrom) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="cart-content">
            <CheckoutForm
              customerInfo={customerInfo}
              onCustomerChange={setCustomer}
              deliveryType={deliveryType}
              onDeliveryTypeChange={onDeliveryTypeChange}
              showErrors={showErrors}
            />
            {deliveryType === 'pickup' && shop.address && (
              <div className="calm-note-card">
                <MapPin className="w-4 h-4 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
                <div>
                  <p className="text-sm font-semibold">Адрес самовывоза</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    {shop.address}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Зафиксированный итог + спокойная кнопка оформления (не дёргается при скролле) */}
      {lines.length > 0 && (
        <footer className="cart-locked-footer">
          <div className="cart-summary-meta">
            <span>{deliveryType === 'pickup' ? 'Самовывоз' : 'Доставка'}</span>
            <span>{finalDelivery === 0 ? 'Бесплатно' : formatPrice(finalDelivery, currency)}</span>
          </div>
          <div className="cart-summary-total">
            <span>Итого:</span>
            <strong>{formatPrice(total, currency)}</strong>
          </div>

          {view === 'cart' ? (
            <button
              type="button"
              onClick={() => setStep('checkout')}
              disabled={belowMinOrder}
              className="calm-primary-btn w-full"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>
                {belowMinOrder
                  ? `Добавьте ещё на ${formatPrice(minOrderLeft, currency)}`
                  : 'Оформить заказ в WhatsApp'}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={sendOrder}
                disabled={belowMinOrder || !waPhone}
                className="calm-primary-btn w-full"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>{!waPhone ? 'WhatsApp не указан' : 'Отправить заказ в WhatsApp'}</span>
              </button>
              {sent && (
                <div className="mt-2 flex items-center justify-between gap-2 text-xs px-1">
                  <span style={{ color: 'var(--muted)' }}>Чат открыт — нажмите «Отправить».</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearCart()
                      setSent(false)
                      setStep('cart')
                    }}
                    className="font-semibold underline"
                    style={{ color: 'var(--brand)' }}
                  >
                    Очистить
                  </button>
                </div>
              )}
            </>
          )}
        </footer>
      )}
    </div>
  )
}
