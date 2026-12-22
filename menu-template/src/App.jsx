import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { X, ShoppingCart } from 'lucide-react'
import { shops, defaultShopId } from './data/shops'
import { useCart } from './hooks/useCart'
import { ShopHeader } from './components/ShopHeader'
import { StickyNav } from './components/StickyNav'
import { MenuGrid } from './components/MenuGrid'
import { CartBottomSheet } from './components/CartBottomSheet'
import { AdminPanel } from './components/AdminPanel'

function App() {
  const [shopId, setShopId] = useState(defaultShopId)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Все')
  const [cartOpen, setCartOpen] = useState(false)
  const [detailItem, setDetailItem] = useState(null)
  const [deliveryType, setDeliveryType] = useState('delivery')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const shop = params.get('shop')
    if (shop && (shops[shop] || shop === 'admin')) {
      setShopId(shop)
    } else {
      setShopId(defaultShopId)
    }
  }, [])

  const shop = shops[shopId]

  // Админ-панель
  if (shopId === 'admin') {
    return <AdminPanel onBack={() => setShopId(defaultShopId)} />
  }

  // Защита: если заведение не найдено, показываем сообщение вместо белого экрана
  if (!shop) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            Заведение не найдено
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Проверьте параметр URL: <code>?shop=sushi</code> или <code>?shop=admin</code> для админки
          </p>
        </div>
      </div>
    )
  }

  const {
    cart,
    customerInfo,
    itemCount,
    subtotal,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    setCustomer,
  } = useCart(shopId)

  useEffect(() => {
    if (customerInfo.deliveryType) {
      setDeliveryType(customerInfo.deliveryType)
    }
  }, [customerInfo])

  const categories = useMemo(
    () => ['Все', ...shop.categories],
    [shop.categories]
  )

  const handleAddItem = useCallback(
    (item) => {
      addItem(item)
    },
    [addItem]
  )

  const handleUpdateQty = useCallback(
    (itemId, delta) => {
      if (delta <= -998) {
        removeItem(itemId)
      } else {
        const item = cart[itemId]
        if (item) {
          updateQty(itemId, delta)
        }
      }
      if (Object.keys(cart).length > 0) setCartOpen(true)
    },
    [cart, removeItem, updateQty]
  )

  const handleRemoveItem = useCallback((itemId) => {
    removeItem(itemId)
  }, [removeItem])

  const handleOpenDetail = (item) => {
    setDetailItem(item)
  }

  const handleCloseDetail = () => {
    setDetailItem(null)
  }

  const deliveryFee = shop.deliveryFee ?? 0
  const freeDeliveryFrom = shop.freeDeliveryFrom ?? 0
  const isFreeDelivery = subtotal >= freeDeliveryFrom && deliveryType === 'delivery'
  const finalDelivery = deliveryType === 'pickup' ? 0 : isFreeDelivery ? 0 : deliveryFee
  const total = subtotal + finalDelivery

  const accent = shop.theme.accent

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'KZT',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', shop.theme.mode)
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      shop.theme.mode === 'dark' ? '#0f172a' : '#ffffff'
    )
  }, [shop])
  const handleWhatsAppOrder = () => {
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
    window.open(url, '_blank')
  }

  const handleCheckoutSubmit = () => {
    setCustomer(customerInfo)
    setCartOpen(false)
    handleWhatsAppOrder()
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="fixed inset-0 -z-10 bg-gray-50 dark:bg-gray-900 transition-colors duration-300" />

      <ShopHeader shop={shop} />

      <StickyNav
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 overflow-y-auto">
        <MenuGrid
          items={shop.items}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          onAdd={handleAddItem}
          onDetail={handleOpenDetail}
        />
      </main>

      {itemCount > 0 && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
          aria-label="Корзина"
        >
          <ShoppingCart className="w-6 h-6" />
          <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
            {itemCount}
          </span>
        </button>
      )}

      <CartBottomSheet
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        customerInfo={customerInfo}
        setCustomer={(info) => setCustomer({ ...info, deliveryType })}
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        freeDeliveryFrom={freeDeliveryFrom}
        deliveryType={deliveryType}
        onDeliveryTypeChange={setDeliveryType}
        shop={shop}
        onCheckout={handleUpdateQty}
      />

      {detailItem && (
        <div className="bottom-sheet-overlay">
          <div className="absolute inset-0" onClick={handleCloseDetail} />
          <div className="bottom-sheet">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">{detailItem.name}</h2>
              <button
                onClick={handleCloseDetail}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative h-64 rounded-2xl overflow-hidden mb-4">
              <img
                src={detailItem.image}
                alt={detailItem.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src =
                    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80'
                }}
              />
              {detailItem.badge && (
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur text-[10px] font-bold uppercase tracking-tighter text-indigo-600 shadow-sm border border-white/50">
                  {detailItem.badge}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                  Состав
                </h3>
                <p className="text-gray-700 text-sm">{detailItem.description}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                  Вес
                </h3>
                <p className="text-gray-700 text-sm">{detailItem.weight}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                  Цена
                </h3>
                <p className="text-lg font-bold text-indigo-600">
                  {formatPrice(detailItem.price)}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <button
                onClick={() => {
                  handleAddItem(detailItem)
                  handleCloseDetail()
                }}
                className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" /> Добавить в корзину
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App