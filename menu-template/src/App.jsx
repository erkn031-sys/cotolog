import React, { useEffect, useState } from 'react'
import { shops, defaultShopId } from './data/shops'
import { useCart } from './hooks/useCart'
import { ShopHeader } from './components/ShopHeader'
import { StickyNav } from './components/StickyNav'
import { MenuGrid } from './components/MenuGrid'
import { DishSheet } from './components/DishSheet'
import { CartBar } from './components/CartBar'
import { CartBottomSheet } from './components/CartBottomSheet'

// адрес страницы не меняется во время работы, поэтому читаем его один раз
const requested = new URLSearchParams(window.location.search).get('shop')
const shopId = Object.hasOwn(shops, requested) ? requested : defaultShopId
const shop = shops[shopId]
const categories = ['Все', ...shop.categories]

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Все')
  const [cartOpen, setCartOpen] = useState(false)
  const [detailItem, setDetailItem] = useState(null)
  const { cart, customerInfo, subtotal, addItem, updateQty, setCustomer } = useCart(shopId)

  const deliveryType = customerInfo.deliveryType || 'delivery'

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', shop.theme.mode)
  }, [])

  return (
    <div className="min-h-screen">
      <ShopHeader shop={shop} />

      <StickyNav
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <MenuGrid
        items={shop.items}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        cart={cart}
        onAdd={addItem}
        onUpdate={updateQty}
        onDetail={setDetailItem}
      />

      <CartBar cart={cart} onClick={() => setCartOpen(true)} />

      <DishSheet item={detailItem} onClose={() => setDetailItem(null)} onAdd={addItem} />

      <CartBottomSheet
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        customerInfo={customerInfo}
        setCustomer={setCustomer}
        subtotal={subtotal}
        deliveryFee={shop.deliveryFee ?? 0}
        freeDeliveryFrom={shop.freeDeliveryFrom ?? 0}
        deliveryType={deliveryType}
        onDeliveryTypeChange={(type) => setCustomer({ ...customerInfo, deliveryType: type })}
        shop={shop}
        onCheckout={updateQty}
      />
    </div>
  )
}

export default App
