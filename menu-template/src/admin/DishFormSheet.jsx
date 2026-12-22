import React, { useEffect, useRef, useState } from 'react'
import { ImagePlus, Trash2, UtensilsCrossed } from 'lucide-react'
import { BottomSheet } from '../components/BottomSheet'
import { compressImageFile } from '../utils/format'

const BADGE_PRESETS = ['', 'Хит', 'Новинка', 'Выгодно', 'Острое']

export function DishFormSheet({ isOpen, dish, categories, currency = '₸', onClose, onSave }) {
  const fileRef = useRef(null)
  const [form, setForm] = useState({
    name: '',
    category: categories[0] || 'Меню',
    price: '',
    oldPrice: '',
    weight: '',
    badge: '',
    description: '',
    image: '',
    available: true,
  })
  const [imgBroken, setImgBroken] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    if (dish) {
      setForm({
        name: dish.name || '',
        category: dish.category || categories[0] || 'Меню',
        price: dish.price !== undefined ? String(dish.price) : '',
        oldPrice: dish.oldPrice ? String(dish.oldPrice) : '',
        weight: dish.weight || '',
        badge: dish.badge || '',
        description: dish.description || '',
        image: dish.image || '',
        available: dish.available !== false,
      })
    } else {
      setForm({
        name: '',
        category: categories[0] || 'Меню',
        price: '',
        oldPrice: '',
        weight: '',
        badge: '',
        description: '',
        image: '',
        available: true,
      })
    }
    setImgBroken(false)
    setError('')
  }, [isOpen, dish, categories])

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (key === 'image') setImgBroken(false)
    if (error) setError('')
  }

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const dataUrl = await compressImageFile(file)
      setField('image', dataUrl)
    } catch (err) {
      setError(err.message || 'Не удалось загрузить фото')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (!form.name.trim()) {
      setError('Укажите название блюда')
      return
    }
    const priceNum = Number(form.price)
    if (form.price === '' || Number.isNaN(priceNum) || priceNum < 0) {
      setError('Укажите корректную цену')
      return
    }
    const rawOld = form.oldPrice.trim()
    const oldPriceNum = rawOld && Number(rawOld) > 0 ? Number(rawOld) : null
    if (oldPriceNum !== null && (Number.isNaN(oldPriceNum) || oldPriceNum <= priceNum)) {
      setError('Старая цена должна быть выше текущей (или оставьте поле пустым)')
      return
    }

    onSave({
      name: form.name.trim(),
      category: form.category.trim() || categories[0] || 'Меню',
      price: priceNum,
      oldPrice: oldPriceNum,
      weight: form.weight.trim(),
      badge: form.badge.trim() || null,
      description: form.description.trim(),
      image: form.image.trim(),
      available: form.available,
    })
  }

  const categoryOptions = categories.includes(form.category) || !form.category
    ? categories
    : [form.category, ...categories]

  const footer = (
    <button type="button" onClick={handleSubmit} className="cta justify-center">
      {dish ? 'Сохранить изменения' : 'Добавить блюдо'}
    </button>
  )

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={dish ? 'Редактировать блюдо' : 'Новое блюдо'}
      footer={footer}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="admin-alert is-danger" role="alert">
            {error}
          </div>
        )}

        {/* Фото */}
        <div className="panel p-3.5">
          <div className="flex items-center gap-3.5">
            <div className="admin-thumb-lg">
              {form.image && !imgBroken ? (
                <img src={form.image} alt="" className="w-full h-full object-cover" onError={() => setImgBroken(true)} />
              ) : (
                <UtensilsCrossed className="w-7 h-7" style={{ color: 'var(--muted)' }} />
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="admin-btn-soft"
                >
                  <ImagePlus className="w-4 h-4" />
                  {uploading ? 'Сжимаем…' : 'Загрузить фото'}
                </button>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => setField('image', '')}
                    className="admin-btn-soft"
                    style={{ color: 'var(--danger)' }}
                    aria-label="Удалить фото"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFile}
              />
              <input
                type="url"
                placeholder="Или вставьте ссылку https://..."
                value={form.image.startsWith('data:') ? '' : form.image}
                onChange={(e) => setField('image', e.target.value)}
                className="admin-input-sm"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="dish-name">
            Название *
          </label>
          <input
            id="dish-name"
            type="text"
            placeholder="Например, Филадельфия Классик"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            className="input"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="dish-category">
              Категория
            </label>
            <select
              id="dish-category"
              value={form.category}
              onChange={(e) => setField('category', e.target.value)}
              className="input"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="dish-weight">
              Вес / объём
            </label>
            <input
              id="dish-weight"
              type="text"
              placeholder="220 г"
              value={form.weight}
              onChange={(e) => setField('weight', e.target.value)}
              className="input"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="dish-price">
              Цена ({currency}) *
            </label>
            <input
              id="dish-price"
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="4200"
              value={form.price}
              onChange={(e) => setField('price', e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="dish-oldprice">
              Старая цена (скидка)
            </label>
            <input
              id="dish-oldprice"
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="Необязательно"
              value={form.oldPrice}
              onChange={(e) => setField('oldPrice', e.target.value)}
              className="input"
            />
          </div>
        </div>

        <div>
          <span className="field-label">Метка на фото (попадает в «Советуем»)</span>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {BADGE_PRESETS.map((preset) => (
              <button
                key={preset || 'none'}
                type="button"
                aria-pressed={form.badge === preset}
                onClick={() => setField('badge', preset)}
                className="chip"
                style={{ height: 34, fontSize: 13 }}
              >
                {preset || 'Без метки'}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Или напишите свою метку (например, -20%)"
            value={form.badge}
            onChange={(e) => setField('badge', e.target.value)}
            className="input"
          />
        </div>

        <div>
          <label className="field-label" htmlFor="dish-desc">
            Состав / описание
          </label>
          <textarea
            id="dish-desc"
            rows={3}
            placeholder="Лосось, сливочный сыр, огурец, кунжут"
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            className="input"
          />
        </div>

        <label className="panel p-3.5 flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <p className="font-semibold text-sm">В наличии (показывать в меню)</p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Если выключить, блюдо попадёт в стоп-лист
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.available}
            onClick={() => setField('available', !form.available)}
            className={form.available ? 'admin-switch is-on' : 'admin-switch'}
          >
            <span />
          </button>
        </label>
      </form>
    </BottomSheet>
  )
}
