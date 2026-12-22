import React from 'react'
import { Clock, Gift, Lock, MapPin, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { BottomSheet } from './BottomSheet'
import { cleanWhatsApp, formatPrice } from '../utils/format'
import { WhatsAppIcon } from './Icons'

export function InfoSheet({ kind, shop, onClose, onSelectDish, onOpenAdmin }) {
  if (!kind) return null

  const waPhone = cleanWhatsApp(shop.whatsapp)
  const currency = shop.currency || '₸'
  const promoItems = (shop.items || []).filter(
    (item) => item.available !== false && ((item.oldPrice && item.oldPrice > item.price) || item.badge === 'Выгодно')
  )

  const openWa = () => {
    if (!waPhone) return
    const text = encodeURIComponent(`Здравствуйте! Вопрос по заказу в «${shop.name}».`)
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  if (kind === 'promo') {
    return (
      <BottomSheet isOpen onClose={onClose} title="Акции и бонусы">
        <div className="panel p-4 space-y-2.5 border" style={{ borderColor: 'var(--brand-border)' }}>
          <div className="flex items-center gap-2.5">
            <span className="bonus-icon-badge" style={{ width: 40, height: 40 }}>
              <Gift className="w-5 h-5" />
            </span>
            <div>
              <p className="font-bold text-base">{shop.bonusTitle || 'Бонусы с каждого заказа'}</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {shop.bonusSubtitle || 'Копите баллы и тратьте на любимые блюда'}
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Начисляем бонусы при каждом заказе через WhatsApp. Сообщите оператору при оформлении, чтобы списать накопленные баллы.
          </p>
        </div>

        {shop.freeDeliveryFrom > 0 && (
          <div className="panel p-4 flex items-start gap-3">
            <Truck className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
            <div>
              <p className="font-bold text-sm">Бесплатная доставка</p>
              <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
                При заказе от {formatPrice(shop.freeDeliveryFrom, currency)} доставим бесплатно по району {shop.deliveryArea || 'города'}.
              </p>
            </div>
          </div>
        )}

        {promoItems.length > 0 && (
          <div className="space-y-2">
            <p className="field-label flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              Выгодные предложения
            </p>
            <div className="panel">
              {promoItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onClose()
                    onSelectDish?.(item)
                  }}
                  className="line w-full text-left items-center"
                >
                  {item.image && <img src={item.image} alt="" className="line-thumb" />}
                  <div className="flex-1 min-w-0">
                    <p className="line-name">{item.name}</p>
                    <p className="line-sub">
                      <span className="font-bold" style={{ color: 'var(--brand-light)' }}>
                        {formatPrice(item.price, currency)}
                      </span>
                      {item.oldPrice && (
                        <span className="dish-oldprice">{formatPrice(item.oldPrice, currency)}</span>
                      )}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </BottomSheet>
    )
  }

  if (kind === 'about') {
    return (
      <BottomSheet isOpen onClose={onClose} title={`О ресторане`}>
        <div className="panel p-4 space-y-3">
          <div>
            <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-serif)' }}>
              {shop.name}
            </h3>
            {shop.tagline && (
              <p className="text-sm mt-0.5" style={{ color: 'var(--brand-light)' }}>
                {shop.tagline}
              </p>
            )}
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Готовим из свежих отборных продуктов по традиционным восточным рецептам — щедрые порции, ароматные специи и быстрая доставка горячих блюд прямо к вашему дастархану.
          </p>
          <div className="grid grid-cols-1 gap-2.5 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
            {shop.workingHours && (
              <div className="flex items-center gap-2.5 text-sm">
                <Clock className="w-4 h-4 flex-none" style={{ color: 'var(--brand)' }} />
                <span>Ежедневно: {shop.workingHours}</span>
              </div>
            )}
            {shop.deliveryArea && (
              <div className="flex items-center gap-2.5 text-sm">
                <Truck className="w-4 h-4 flex-none" style={{ color: 'var(--brand)' }} />
                <span>Зона доставки: {shop.deliveryArea}</span>
              </div>
            )}
            {shop.address && (
              <div className="flex items-center gap-2.5 text-sm">
                <MapPin className="w-4 h-4 flex-none" style={{ color: 'var(--brand)' }} />
                <span>{shop.address}</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose()
            onOpenAdmin?.()
          }}
          className="panel p-3.5 w-full flex items-center justify-center gap-2 text-sm font-semibold"
          style={{ color: 'var(--muted)' }}
        >
          <Lock className="w-4 h-4" />
          Управление меню (Админ-панель)
        </button>
      </BottomSheet>
    )
  }

  // kind === 'contacts'
  return (
    <BottomSheet
      isOpen
      onClose={onClose}
      title="Контакты"
      footer={
        waPhone ? (
          <button type="button" onClick={openWa} className="wa-main-btn">
            <span className="wa-main-left">
              <WhatsAppIcon className="w-5 h-5" />
              <span>Написать в WhatsApp</span>
            </span>
          </button>
        ) : null
      }
    >
      <div className="panel p-4 space-y-3.5">
        {shop.address && (
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Адрес и самовывоз
              </p>
              <p className="font-semibold text-sm mt-0.5">{shop.address}</p>
            </div>
          </div>
        )}
        {shop.workingHours && (
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Время работы
              </p>
              <p className="font-semibold text-sm mt-0.5">{shop.workingHours}</p>
            </div>
          </div>
        )}
        <div className="flex items-start gap-3">
          <Truck className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
          <div>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Условия доставки
            </p>
            <p className="font-semibold text-sm mt-0.5">
              {shop.deliveryFee > 0 ? formatPrice(shop.deliveryFee, currency) : 'Бесплатно'}
              {shop.freeDeliveryFrom > 0
                ? ` · бесплатно от ${formatPrice(shop.freeDeliveryFrom, currency)}`
                : ''}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 mt-0.5 flex-none" style={{ color: '#24c254' }} />
          <div>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Оплата
            </p>
            <p className="font-semibold text-sm mt-0.5">Kaspi QR / перевод или наличными курьеру</p>
          </div>
        </div>
      </div>
    </BottomSheet>
  )
}
