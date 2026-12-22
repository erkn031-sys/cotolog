import React, { useRef, useState } from 'react'
import { Check, ImagePlus, Moon, Shield, Sun, X } from 'lucide-react'
import { BRAND_PRESETS } from '../utils/theme'
import { cleanWhatsApp, compressImageFile } from '../utils/format'
import { getLocalAdminPin, setLocalAdminPin } from '../hooks/useShops'

const CURRENCY_PRESETS = ['₸', '₽', '$', '€', 'с']

export function SettingsTab({ shop, syncMode, isCustomPin, onUpdateShop, onToast }) {
  const [oldPin, setOldPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [pinMsg, setPinMsg] = useState('')
  const heroFileRef = useRef(null)

  const set = (patch) => onUpdateShop(patch)
  const setTheme = (themePatch) => onUpdateShop({ theme: themePatch })

  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressImageFile(file, 960, 0.78)
      set({ heroImage: dataUrl })
      onToast('Фото баннера обновлено')
    } catch {
      onToast('Не удалось загрузить изображение')
    } finally {
      e.target.value = ''
    }
  }

  const handlePinChange = (e) => {
    e.preventDefault()
    if (oldPin.trim() !== getLocalAdminPin()) {
      setPinMsg('Текущий PIN указан неверно')
      return
    }
    if (!/^\d{4,8}$/.test(newPin.trim())) {
      setPinMsg('Новый PIN должен содержать от 4 до 8 цифр')
      return
    }
    setLocalAdminPin(newPin.trim())
    setOldPin('')
    setNewPin('')
    setPinMsg('')
    onToast('PIN-код обновлён')
  }

  const currentBrand = shop.theme?.brand || '#e5b363'
  const cleanWa = cleanWhatsApp(shop.whatsapp)

  return (
    <div className="space-y-4">
      <section className="panel p-4 space-y-4">
        <h2 className="text-base font-extrabold">О заведении</h2>

        <div>
          <label className="field-label" htmlFor="shop-name">
            Название заведения
          </label>
          <input
            id="shop-name"
            type="text"
            value={shop.name}
            onChange={(e) => set({ name: e.target.value })}
            className="input"
          />
        </div>

        <div>
          <label className="field-label" htmlFor="shop-tagline">
            Короткий слоган (под названием)
          </label>
          <input
            id="shop-tagline"
            type="text"
            placeholder="Свежие роллы и сеты за 45 минут"
            value={shop.tagline}
            onChange={(e) => set({ tagline: e.target.value })}
            className="input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="shop-area">
              Район доставки
            </label>
            <input
              id="shop-area"
              type="text"
              placeholder="Косшы / Лесная поляна"
              value={shop.deliveryArea}
              onChange={(e) => set({ deliveryArea: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="shop-hours">
              Часы работы
            </label>
            <input
              id="shop-hours"
              type="text"
              placeholder="11:00 — 23:00"
              value={shop.workingHours}
              onChange={(e) => set({ workingHours: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="shop-address">
            Адрес самовывоза
          </label>
          <input
            id="shop-address"
            type="text"
            placeholder="ул. Абая 45, Косшы"
            value={shop.address}
            onChange={(e) => set({ address: e.target.value })}
            className="input"
          />
          <p className="text-xs mt-1 ml-1" style={{ color: 'var(--muted)' }}>
            Показывается клиенту в корзине при выборе «Самовывоз».
          </p>
        </div>
      </section>

      <section className="panel p-4 space-y-4">
        <h2 className="text-base font-extrabold">WhatsApp и доставка</h2>

        <div>
          <label className="field-label" htmlFor="shop-wa">
            Номер WhatsApp для приёма заказов
          </label>
          <input
            id="shop-wa"
            type="tel"
            placeholder="77001234567"
            value={shop.whatsapp}
            onChange={(e) => set({ whatsapp: e.target.value })}
            className="input"
          />
          <p className="text-xs mt-1 ml-1" style={{ color: 'var(--muted)' }}>
            {cleanWa
              ? `Ссылка для заказов: wa.me/${cleanWa}`
              : 'Укажите номер с кодом страны (например, 77001234567)'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="field-label" htmlFor="shop-fee">
              Доставка ({shop.currency})
            </label>
            <input
              id="shop-fee"
              type="number"
              min="0"
              value={shop.deliveryFee}
              onChange={(e) => set({ deliveryFee: Math.max(0, Number(e.target.value) || 0) })}
              className="input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="shop-free">
              Бесплатно от ({shop.currency})
            </label>
            <input
              id="shop-free"
              type="number"
              min="0"
              placeholder="0 — нет"
              value={shop.freeDeliveryFrom}
              onChange={(e) => set({ freeDeliveryFrom: Math.max(0, Number(e.target.value) || 0) })}
              className="input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="shop-min">
              Мин. заказ ({shop.currency})
            </label>
            <input
              id="shop-min"
              type="number"
              min="0"
              placeholder="0 — без мин."
              value={shop.minOrder || 0}
              onChange={(e) => set({ minOrder: Math.max(0, Number(e.target.value) || 0) })}
              className="input"
            />
          </div>
        </div>

        <div>
          <span className="field-label">Валюта</span>
          <div className="flex items-center gap-2 flex-wrap">
            {CURRENCY_PRESETS.map((cur) => (
              <button
                key={cur}
                type="button"
                aria-pressed={shop.currency === cur}
                onClick={() => set({ currency: cur })}
                className="chip"
                style={{ height: 38, minWidth: 44 }}
              >
                {cur}
              </button>
            ))}
            <input
              type="text"
              maxLength={5}
              aria-label="Своя валюта"
              value={shop.currency}
              onChange={(e) => set({ currency: e.target.value || '₸' })}
              className="admin-input-sm w-20 text-center"
            />
          </div>
        </div>
      </section>

      <section className="panel p-4 space-y-4">
        <h2 className="text-base font-extrabold">Главный баннер, бонусы и футер</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="shop-hero-title">
              Заголовок баннера (белый)
            </label>
            <input
              id="shop-hero-title"
              type="text"
              placeholder="Настоящий вкус"
              value={shop.heroTitle || ''}
              onChange={(e) => set({ heroTitle: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="shop-hero-highlight">
              Акцентное слово (золотое)
            </label>
            <input
              id="shop-hero-highlight"
              type="text"
              placeholder="Востока"
              value={shop.heroHighlight || ''}
              onChange={(e) => set({ heroHighlight: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="shop-hero-sub">
              Описание (строка 1)
            </label>
            <input
              id="shop-hero-sub"
              type="text"
              placeholder="Свежие блюда • Щедрые порции"
              value={shop.heroSubtitle || ''}
              onChange={(e) => set({ heroSubtitle: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="shop-hero-subnote">
              Описание (строка 2)
            </label>
            <input
              id="shop-hero-subnote"
              type="text"
              placeholder="Быстрая доставка"
              value={shop.heroSubnote || ''}
              onChange={(e) => set({ heroSubnote: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="shop-hero-img">
            Фото главного баннера (URL или файл)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="shop-hero-img"
              type="text"
              placeholder="/images/hero-plov.jpg"
              value={shop.heroImage || ''}
              onChange={(e) => set({ heroImage: e.target.value })}
              className="input flex-1"
            />
            <input
              ref={heroFileRef}
              type="file"
              accept="image/*"
              onChange={handleHeroUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => heroFileRef.current?.click()}
              className="admin-btn-soft h-[52px] px-3.5"
              title="Загрузить фото с устройства"
            >
              <ImagePlus className="w-4 h-4" />
              <span className="hidden sm:inline">Фото</span>
            </button>
            {shop.heroImage && (
              <button
                type="button"
                onClick={() => set({ heroImage: '' })}
                className="admin-icon-sm h-[52px] w-[44px]"
                title="Сбросить фото"
                aria-label="Сбросить фото баннера"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
          <div>
            <label className="field-label" htmlFor="shop-bonus-title">
              Заголовок бонусного блока
            </label>
            <input
              id="shop-bonus-title"
              type="text"
              placeholder="Бонусы с каждого заказа"
              value={shop.bonusTitle || ''}
              onChange={(e) => set({ bonusTitle: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="shop-bonus-sub">
              Подзаголовок бонусного блока
            </label>
            <input
              id="shop-bonus-sub"
              type="text"
              placeholder="Тратьте на любимые блюда!"
              value={shop.bonusSubtitle || ''}
              onChange={(e) => set({ bonusSubtitle: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="shop-footer-quote">
            Подпись внизу страницы
          </label>
          <input
            id="shop-footer-quote"
            type="text"
            placeholder="Восточный двор — вкус, который объединяет"
            value={shop.footerQuote || ''}
            onChange={(e) => set({ footerQuote: e.target.value })}
            className="input"
          />
        </div>
      </section>

      <section className="panel p-4 space-y-4">
        <h2 className="text-base font-extrabold">Оформление витрины</h2>

        <div>
          <span className="field-label">Тема</span>
          <div className="seg">
            <button
              type="button"
              aria-pressed={shop.theme?.mode !== 'dark'}
              onClick={() => setTheme({ mode: 'light' })}
              className="inline-flex items-center justify-center gap-2"
            >
              <Sun className="w-4 h-4" />
              Светлая
            </button>
            <button
              type="button"
              aria-pressed={shop.theme?.mode === 'dark'}
              onClick={() => setTheme({ mode: 'dark' })}
              className="inline-flex items-center justify-center gap-2"
            >
              <Moon className="w-4 h-4" />
              Тёмная
            </button>
          </div>
        </div>

        <div>
          <span className="field-label">Фирменный цвет</span>
          <div className="flex items-center gap-2.5 flex-wrap">
            {BRAND_PRESETS.map((preset) => {
              const selected = currentBrand.toLowerCase() === preset.color.toLowerCase()
              return (
                <button
                  key={preset.color}
                  type="button"
                  title={preset.name}
                  aria-label={preset.name}
                  onClick={() => setTheme({ brand: preset.color })}
                  className="admin-swatch"
                  style={{ background: preset.color }}
                >
                  {selected && <Check className="w-4 h-4 text-white" />}
                </button>
              )
            })}

            <label className="admin-btn-soft cursor-pointer">
              <input
                type="color"
                value={currentBrand}
                onChange={(e) => setTheme({ brand: e.target.value })}
                className="w-5 h-5 border-0 p-0 bg-transparent cursor-pointer"
              />
              Свой цвет
            </label>
          </div>
        </div>
      </section>

      <section className="panel p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4" style={{ color: 'var(--focus)' }} />
          <h2 className="text-base font-extrabold">PIN-код для входа</h2>
        </div>

        {syncMode === 'local' ? (
          <>
            <form onSubmit={handlePinChange} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="password"
                inputMode="numeric"
                placeholder="Текущий PIN"
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                className="input"
              />
              <input
                type="password"
                inputMode="numeric"
                placeholder="Новый PIN (4–8 цифр)"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                className="input"
              />
              <button type="submit" className="admin-btn-primary justify-center">
                Сменить PIN
              </button>
            </form>
            {pinMsg && <p className="field-error mt-1">{pinMsg}</p>}
          </>
        ) : (
          <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
            {isCustomPin
              ? 'Используется ваш серверный PIN-код из Vercel. Чтобы сменить его, обновите переменную '
              : 'Сейчас используется стандартный PIN 1234. Чтобы поставить свой пароль, добавьте переменную '}
            <code>ADMIN_PIN</code> в <strong>Vercel → Settings → Environment Variables</strong> и нажмите{' '}
            <strong>Redeploy</strong>.
          </p>
        )}
      </section>
    </div>
  )
}
