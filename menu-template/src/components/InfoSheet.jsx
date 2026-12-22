import React from 'react'
import { Bike, Clock, Lock, MapPin, ShoppingCart, Utensils } from 'lucide-react'
import { BottomSheet } from './BottomSheet'
import { cleanWhatsApp, formatPrice } from '../utils/format'
import { WhatsAppIcon } from './Icons'

export function InfoSheet({ kind, shop, onClose, onGoMenu, onGoCart, onGoAbout, onOpenAdmin }) {
  if (!kind) return null

  const waPhone = cleanWhatsApp(shop.whatsapp)
  const currency = shop.currency || '₸'

  const openWa = () => {
    if (!waPhone) return
    const text = encodeURIComponent(`Здравствуйте! Вопрос по заказу в «${shop.name}».`)
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  if (kind === 'drawer') {
    return (
      <BottomSheet isOpen onClose={onClose} title={shop.name}>
        <div className="panel overflow-hidden">
          <button
            type="button"
            onClick={() => {
              onClose()
              onGoMenu?.()
            }}
            className="drawer-row"
          >
            <Utensils className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            <span>Меню блюд</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              onGoCart?.()
            }}
            className="drawer-row"
          >
            <ShoppingCart className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            <span>Корзина</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              onGoAbout?.()
            }}
            className="drawer-row"
          >
            <Clock className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            <span>О ресторане и контакты</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenAdmin?.()
            }}
            className="drawer-row"
          >
            <Lock className="w-4 h-4" style={{ color: 'var(--muted)' }} />
            <span style={{ color: 'var(--muted)' }}>Управление меню (Админ)</span>
          </button>
        </div>
      </BottomSheet>
    )
  }

  if (kind === 'delivery') {
    return (
      <BottomSheet
        isOpen
        onClose={onClose}
        title="Доставка"
        footer={
          <button
            type="button"
            onClick={() => {
              onClose()
              onGoMenu?.()
            }}
            className="calm-primary-btn w-full"
          >
            Перейти к меню
          </button>
        }
      >
        <div className="panel p-4 space-y-3">
          <div className="flex items-start gap-3">
            <Bike className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Стоимость доставки
              </p>
              <p className="font-semibold text-sm mt-0.5">
                {shop.deliveryFee > 0 ? formatPrice(shop.deliveryFee, currency) : 'Бесплатно'}
                {shop.freeDeliveryFrom > 0
                  ? ` · бесплатно от ${formatPrice(shop.freeDeliveryFrom, currency)}`
                  : ''}
              </p>
            </div>
          </div>
          {shop.deliveryArea && (
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  Район доставки
                </p>
                <p className="font-semibold text-sm mt-0.5">{shop.deliveryArea}</p>
              </div>
            </div>
          )}
          {shop.minOrder > 0 && (
            <p className="text-xs pt-2 border-t" style={{ color: 'var(--muted)', borderColor: 'var(--line)' }}>
              Минимальный заказ для доставки — {formatPrice(shop.minOrder, currency)}. Самовывоз без ограничений.
            </p>
          )}
        </div>
      </BottomSheet>
    )
  }

  if (kind === 'hours') {
    return (
      <BottomSheet isOpen onClose={onClose} title="Режим работы">
        <div className="panel p-4 space-y-3">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Ежедневно без выходных
              </p>
              <p className="font-semibold text-base mt-0.5">{shop.workingHours || '10:00 — 23:00'}</p>
            </div>
          </div>
          {shop.address && (
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--brand)' }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  Адрес ресторана
                </p>
                <p className="font-semibold text-sm mt-0.5">{shop.address}</p>
              </div>
            </div>
          )}
        </div>
      </BottomSheet>
    )
  }

  // contacts
  return (
    <BottomSheet
      isOpen
      onClose={onClose}
      title="Контакты"
      footer={
        waPhone ? (
          <button type="button" onClick={openWa} className="calm-primary-btn w-full">
            <WhatsAppIcon className="w-5 h-5" />
            <span>Написать в WhatsApp</span>
          </button>
        ) : null
      }
    >
      <div className="panel p-4 space-y-3">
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
                Часы работы
              </p>
              <p className="font-semibold text-sm mt-0.5">{shop.workingHours}</p>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
