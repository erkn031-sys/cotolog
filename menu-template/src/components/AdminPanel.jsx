import React, { useState } from 'react'
import { Plus, Trash2, Save, Download, Edit2, ChevronRight } from 'lucide-react'
import { shops } from '../data/shops'

export function AdminPanel({ onBack }) {
  const [shopsData, setShopsData] = useState(shops)
  const [selectedShopId, setSelectedShopId] = useState(Object.keys(shopsData)[0])
  const [editingItem, setEditingItem] = useState(null)
  const [newCategory, setNewCategory] = useState('')

  const shop = shopsData[selectedShopId]

  const handleAddCategory = () => {
    if (!newCategory.trim()) return
    setShopsData((prev) => {
      const next = { ...prev }
      const s = { ...next[selectedShopId] }
      s.categories = [...s.categories, newCategory.trim()]
      next[selectedShopId] = s
      return next
    })
    setNewCategory('')
  }

  const handleAddItem = () => {
    const id = `item-${Date.now()}`
    setShopsData((prev) => {
      const next = { ...prev }
      const s = { ...next[selectedShopId] }
      s.items = [
        ...s.items,
        { id, category: s.categories[0] || '', name: '', description: '', weight: '', price: 0, image: '', badge: null },
      ]
      next[selectedShopId] = s
      return next
    })
    setEditingItem(id)
  }

  const handleDeleteItem = (itemId) => {
    setShopsData((prev) => {
      const next = { ...prev }
      const s = { ...next[selectedShopId] }
      s.items = s.items.filter((i) => i.id !== itemId)
      next[selectedShopId] = s
      return next
    })
    if (editingItem === itemId) setEditingItem(null)
  }

  const handleUpdateItem = (itemId, field, value) => {
    setShopsData((prev) => {
      const next = { ...prev }
      const s = { ...next[selectedShopId] }
      s.items = s.items.map((i) =>
        i.id === itemId ? { ...i, [field]: value } : i
      )
      next[selectedShopId] = s
      return next
    })
  }

  const handleUpdateShop = (field, value) => {
    setShopsData((prev) => {
      const next = { ...prev }
      const s = { ...next[selectedShopId] }
      if (field === 'theme') {
        s.theme = { ...s.theme, ...value }
      } else {
        s[field] = value
      }
      next[selectedShopId] = s
      return next
    })
  }

  const handleExport = () => {
    const json = JSON.stringify(shopsData, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'shops.js'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Админка меню</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Редактирование заведений и товаров. Изменения сохраняются в сессию.
            </p>
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronRight className="w-4 h-4" rotate={180} /> Вернуться к меню
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
            Заведение
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {Object.keys(shopsData).map((id) => (
              <button
                key={id}
                onClick={() => setSelectedShopId(id)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedShopId === id
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 border border-transparent'
                }`}
              >
                {shopsData[id].name}
              </button>
            ))}
            <button
              onClick={() => {
                const id = `shop-${Date.now()}`
                setShopsData((prev) => ({
                  ...prev,
                  [id]: {
                    id,
                    name: 'Новое заведение',
                    tagline: '',
                    deliveryArea: '',
                    workingHours: '',
                    address: '',
                    whatsapp: '',
                    theme: { mode: 'light', accent: '#6366f1' },
                    currency: '₸',
                    deliveryFee: 0,
                    freeDeliveryFrom: 0,
                    categories: [],
                    items: [],
                  },
                }))
                setSelectedShopId(id)
              }}
              className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-indigo-100 text-indigo-600 text-sm font-medium hover:bg-indigo-200 transition-colors"
            >
              <Plus className="w-4 h-4" /> Добавить заведение
            </button>
          </div>
        </div>
        {shop && (
          <>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h2 className="text-lg font-bold mb-4">Настройки заведения</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Название
                  </label>
                  <input
                    type="text"
                    value={shop.name}
                    onChange={(e) => handleUpdateShop('name', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    WhatsApp (только цифры)
                  </label>
                  <input
                    type="text"
                    value={shop.whatsapp}
                    onChange={(e) => handleUpdateShop('whatsapp', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Район доставки
                  </label>
                  <input
                    type="text"
                    value={shop.deliveryArea}
                    onChange={(e) => handleUpdateShop('deliveryArea', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Часы работы
                  </label>
                  <input
                    type="text"
                    value={shop.workingHours}
                    onChange={(e) => handleUpdateShop('workingHours', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Адрес
                  </label>
                  <input
                    type="text"
                    value={shop.address}
                    onChange={(e) => handleUpdateShop('address', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Тегилайн
                  </label>
                  <input
                    type="text"
                    value={shop.tagline}
                    onChange={(e) => handleUpdateShop('tagline', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Тема
                  </label>
                  <select
                    value={shop.theme.mode}
                    onChange={(e) =>
                      handleUpdateShop('theme', { mode: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="light">Светлая</option>
                    <option value="dark">Тёмная</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Акцент (HEX)
                  </label>
                  <input
                    type="color"
                    value={shop.theme.accent}
                    onChange={(e) =>
                      handleUpdateShop('theme', { accent: e.target.value })
                    }
                    className="w-10 h-10 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Доставка (₸)
                  </label>
                  <input
                    type="number"
                    value={shop.deliveryFee}
                    onChange={(e) =>
                      handleUpdateShop('deliveryFee', Number(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Бесплатная доставка от (₸)
                  </label>
                  <input
                    type="number"
                    value={shop.freeDeliveryFrom}
                    onChange={(e) =>
                      handleUpdateShop('freeDeliveryFrom', Number(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Категории</h2>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Название категории"
                    className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-48"
                  />
                  <button
                    onClick={handleAddCategory}
                    className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Добавить
                  </button>
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {shop.categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setShopsData((prev) => {
                        const next = { ...prev }
                        const s = { ...next[selectedShopId] }
                        s.categories = s.categories.filter((c) => c !== cat)
                        s.items = s.items.filter((i) => i.category !== cat)
                        next[selectedShopId] = s
                        return next
                      })
                    }}
                    className="whitespace-nowrap px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Товары</h2>
                <button
                  onClick={handleAddItem}
                  className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Добавить товар
                </button>
              </div>
              <div className="space-y-3">
                {shop.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-100 dark:border-gray-600"
                  >
                    {editingItem === item.id ? (
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                          className="px-2 py-1.5 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                          placeholder="Название"
                        />
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                          className="px-2 py-1.5 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                          placeholder="Состав"
                        />
                        <input
                          type="text"
                          value={item.weight}
                          onChange={(e) => handleUpdateItem(item.id, 'weight', e.target.value)}
                          className="px-2 py-1.5 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                          placeholder="Вес"
                        />
                        <input
                          type="number"
                          value={item.price}
                          onChange={(e) => handleUpdateItem(item.id, 'price', Number(e.target.value) || 0)}
                          className="px-2 py-1.5 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                          placeholder="Цена"
                        />
                        <select
                          value={item.category || shop.categories[0] || ''}
                          onChange={(e) => handleUpdateItem(item.id, 'category', e.target.value)}
                          className="px-2 py-1.5 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                        >
                          {shop.categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={item.image}
                          onChange={(e) => handleUpdateItem(item.id, 'image', e.target.value)}
                          className="px-2 py-1.5 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                          placeholder="URL фото"
                        />
                        <input
                          type="text"
                          value={item.badge || ''}
                          onChange={(e) => handleUpdateItem(item.id, 'badge', e.target.value || null)}
                          className="px-2 py-1.5 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                          placeholder="Бейдж"
                        />
                        <button
                          onClick={() => setEditingItem(null)}
                          className="px-2 py-1.5 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-500"
                        >
                          Отмена
                        </button>
                        <button
                          onClick={() => setEditingItem(null)}
                          className="px-2 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                    ) : (
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {item.name || 'Без названия'}
                          </h3>
                          <span className="text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200 px-2 py-0.5 rounded">
                            {item.category || '—'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-bold text-gray-900 dark:text-white">
                            {formatPrice(item.price)}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">{item.weight}</span>
                          {item.badge && (
                            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingItem(item.id)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {shop.items.length === 0 && (
                  <p className="text-gray-500 dark:text-gray-400 text-sm py-4">
                    Товаров нет. Добавьте первый товар.
                  </p>
                )}
              </div>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 mb-6 border border-indigo-100 dark:border-indigo-800">
              <h3 className="text-sm font-semibold text-indigo-900 dark:text-indigo-100 mb-2">
                Экспорт данных
              </h3>
              <p className="text-xs text-indigo-700 dark:text-indigo-300 mb-3">
                Скачайте обновлённый файл <code className="bg-indigo-200 dark:bg-indigo-800 px-1 py-0.5 rounded">shops.js</code>
                и замените им файл в проекте.
              </p>
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                <Download className="w-4 h-4" /> Скачать shops.js
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}