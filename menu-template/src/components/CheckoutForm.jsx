import React, { useState } from 'react'
import { Banknote, QrCode } from 'lucide-react'

// цифры номера без +7
export function phoneDigits(stored = '') {
  const value = String(stored).trim()
  if (value.startsWith('+7')) return value.slice(2).replace(/\D/g, '')
  const digits = value.replace(/\D/g, '')
  return digits.length === 11 && /^[78]/.test(digits) ? digits.slice(1) : digits
}

// «701 234-56-78» для поля ввода
function formatNational(d) {
  let out = d.slice(0, 3)
  if (d.length > 3) out += ` ${d.slice(3, 6)}`
  if (d.length > 6) out += `-${d.slice(6, 8)}`
  if (d.length > 8) out += `-${d.slice(8)}`
  return out
}

// «+7 (701) 234-56-78» для заказа
function formatFull(d) {
  if (!d) return ''
  let out = `+7 (${d.slice(0, 3)}`
  if (d.length > 3) out += `) ${d.slice(3, 6)}`
  if (d.length > 6) out += `-${d.slice(6, 8)}`
  if (d.length > 8) out += `-${d.slice(8)}`
  return out
}

export function getOrderErrors(info, deliveryType) {
  const errors = {}
  const digits = phoneDigits(info.phone)
  if (!info.name?.trim()) errors.name = 'Напишите, как вас зовут'
  if (!digits) errors.phone = 'Нужен номер, чтобы подтвердить заказ'
  else if (digits.length < 10) errors.phone = 'Номер неполный: после +7 нужно 10 цифр'
  else if (digits.length > 10) errors.phone = 'Лишняя цифра: +7 уже стоит слева'
  if (deliveryType === 'delivery' && !info.address?.trim()) errors.address = 'Укажите, куда доставить'
  return errors
}

export function CheckoutForm({ customerInfo, onCustomerChange, deliveryType, onDeliveryTypeChange, showErrors }) {
  const [touched, setTouched] = useState({})
  const errors = getOrderErrors(customerInfo, deliveryType)
  const payment = customerInfo.payment === 'kaspi' ? 'kaspi' : 'cash'

  const set = (field, value) => onCustomerChange({ ...customerInfo, [field]: value })
  const touch = (field) => () => setTouched((prev) => ({ ...prev, [field]: true }))
  const errorOf = (field) => (showErrors || touched[field] ? errors[field] : null)

  const onPhone = (e) => {
    let digits = e.target.value.replace(/\D/g, '')
    // вставили или подставили номер целиком, вместе с 7 или 8
    const pasted = digits.length - phoneDigits(customerInfo.phone).length > 1
    if (pasted && digits.length === 11 && /^[78]/.test(digits)) digits = digits.slice(1)
    // набирают по привычке с 8
    if (digits.startsWith('8')) digits = digits.slice(1)
    set('phone', formatFull(digits.slice(0, 11)))
  }

  const fieldProps = (field) => ({
    id: `order-${field}`,
    onBlur: touch(field),
    'aria-invalid': Boolean(errorOf(field)),
    'aria-describedby': errorOf(field) ? `order-${field}-error` : undefined,
  })

  const error = (field) =>
    errorOf(field) && (
      <p className="field-error" id={`order-${field}-error`}>
        {errorOf(field)}
      </p>
    )

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()} noValidate>
      <div className="seg">
        <button type="button" aria-pressed={deliveryType === 'delivery'} onClick={() => onDeliveryTypeChange('delivery')}>
          Доставка
        </button>
        <button type="button" aria-pressed={deliveryType === 'pickup'} onClick={() => onDeliveryTypeChange('pickup')}>
          Самовывоз
        </button>
      </div>

      <div>
        <label className="field-label" htmlFor="order-name">
          Имя
        </label>
        <input
          {...fieldProps('name')}
          type="text"
          autoComplete="name"
          enterKeyHint="next"
          placeholder="Как к вам обращаться"
          value={customerInfo.name || ''}
          onChange={(e) => set('name', e.target.value)}
          className={errorOf('name') ? 'input is-invalid' : 'input'}
        />
        {error('name')}
      </div>

      <div>
        <label className="field-label" htmlFor="order-phone">
          Телефон
        </label>
        <div className={errorOf('phone') ? 'input is-invalid' : 'input'}>
          <span className="font-semibold">+7</span>
          <input
            {...fieldProps('phone')}
            type="tel"
            autoComplete="tel-national"
            enterKeyHint="next"
            placeholder="701 234-56-78"
            value={formatNational(phoneDigits(customerInfo.phone))}
            onChange={onPhone}
          />
        </div>
        {error('phone')}
      </div>

      {deliveryType === 'delivery' && (
        <div>
          <label className="field-label" htmlFor="order-address">
            Адрес доставки
          </label>
          <input
            {...fieldProps('address')}
            type="text"
            autoComplete="street-address"
            enterKeyHint="next"
            placeholder="Улица, дом, квартира, подъезд"
            value={customerInfo.address || ''}
            onChange={(e) => set('address', e.target.value)}
            className={errorOf('address') ? 'input is-invalid' : 'input'}
          />
          {error('address')}
        </div>
      )}

      <div>
        <p className="field-label" id="order-payment">
          Оплата
        </p>
        <div className="pay" role="radiogroup" aria-labelledby="order-payment">
          <button type="button" role="radio" aria-checked={payment === 'kaspi'} onClick={() => set('payment', 'kaspi')}>
            <QrCode className="w-6 h-6" />
            Kaspi QR / перевод
          </button>
          <button type="button" role="radio" aria-checked={payment === 'cash'} onClick={() => set('payment', 'cash')}>
            <Banknote className="w-6 h-6" />
            Наличные
          </button>
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="order-comment">
          Комментарий
        </label>
        <textarea
          id="order-comment"
          rows={3}
          placeholder="Без лука, приборы, позвонить за 10 минут"
          value={customerInfo.comment || ''}
          onChange={(e) => set('comment', e.target.value)}
          className="input"
        />
      </div>
    </form>
  )
}
