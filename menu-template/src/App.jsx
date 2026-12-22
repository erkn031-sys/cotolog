import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Lock } from 'lucide-react'
import { useShops } from './hooks/useShops'
import { useCart } from './hooks/useCart'
import { applyShopTheme } from './utils/theme'
import { ShopHeader } from './components/ShopHeader'
import { StickyNav } from './components/StickyNav'
import { MenuGrid } from './components/MenuGrid'
import { DishSheet } from './components/DishSheet'
import { CartBar } from './components/CartBar'
import { CartBottomSheet } from './components/CartBottomSheet'
import { AdminLogin } from './admin/AdminLogin'
import { AdminPanel } from './admin/AdminPanel'

const PIN_SESSION_KEY = 'menu_template_admin_pin_session_v1'

function parseRoute() {
  const params = new URLSearchParams(window.location.search)
  const isAdmin =
    window.location.pathname.replace(/\/+$/, '') === '/admin' ||
    params.get('admin') === '1'
  const shopParam = params.get('shop')
  return { isAdmin, shopParam }
}

function App() {
  const [route, setRoute] = useState(parseRoute)
  const [adminPin, setAdminPin] = useState(() => {
    try {
      return sessionStorage.getItem(PIN_SESSION_KEY) || ''
    } catch {
      return ''
    }
  })

  const clearAdminSession = useCallback(() => {
    try {
      sessionStorage.removeItem(PIN_SESSION_KEY)
    } catch {
      // ignore
    }
    setAdminPin('')
  }, [])

  const store = useShops({
    adminPin,
    onAuthExpired: clearAdminSession,
  })

  const adminAuthed = Boolean(adminPin)

  const shopId =
    route.shopParam && Object.hasOwn(store.shops, route.shopParam)
      ? route.shopParam
      : store.defaultShopId
  const shop = store.shops[shopId] || store.shops[store.defaultShopId]

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Все')
  const [cartOpen, setCartOpen] = useState(false)
  const [detailItem, setDetailItem] = useState(null)

  const {
    cart,
    customerInfo,
    subtotal,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    setCustomer,
  } = useCart(shopId, shop.items)

  const categories = useMemo(() => {
    const visibleCategories = shop.categories.filter((cat) =>
      shop.items.some((item) => item.available !== false && item.category === cat)
    )
    return ['Все', ...visibleCategories]
  }, [shop.categories, shop.items])

  useEffect(() => {
    if (activeCategory !== 'Все' && !categories.includes(activeCategory)) {
      setActiveCategory('Все')
    }
  }, [categories, activeCategory])

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    applyShopTheme(shop.theme)
  }, [shop.theme])

  useEffect(() => {
    document.title = route.isAdmin ? `Админка — ${shop.name}` : `${shop.name} — Меню`
  }, [route.isAdmin, shop.name])

  const navigate = (nextIsAdmin, nextShopId = shopId) => {
    const query =
      nextShopId && nextShopId !== store.defaultShopId
        ? `?shop=${encodeURIComponent(nextShopId)}`
        : ''
    const url = `${nextIsAdmin ? '/admin' : '/'}${query}`
    window.history.pushState({}, '', url)
    setRoute({ isAdmin: nextIsAdmin, shopParam: nextShopId })
    window.scrollTo({ top: 0 })
  }

  const handleSelectShop = (nextId) => {
    navigate(route.isAdmin, nextId)
  }

  const handleAdminLogin = (verifiedPin) => {
    try {
      sessionStorage.setItem(PIN_SESSION_KEY, verifiedPin)
    } catch {
      // ignore
    }
    setAdminPin(verifiedPin)
  }

  const handleAdminLogout = () => {
    clearAdminSession()
    navigate(false, shopId)
  }

  if (route.isAdmin) {
    if (!adminAuthed) {
      return (
        <AdminLogin
          shopName={shop.name}
          syncMode={store.syncMode}
          isCustomPin={store.isCustomPin}
          onSuccess={handleAdminLogin}
          onBack={() => navigate(false, shopId)}
        />
      )
    }
    return (
      <AdminPanel
        store={store}
        activeShopId={shopId}
        onSelectShop={handleSelectShop}
        onOpenStorefront={() => navigate(false, shopId)}
        onLogout={handleAdminLogout}
      />
    )
  }

  const deliveryType = customerInfo.deliveryType || 'delivery'

  return (
    <div className="min-h-screen flex flex-col">
      <ShopHeader
        shop={shop}
        showAdminShortcut={adminAuthed}
        onOpenAdmin={() => navigate(true, shopId)}
      />

      <StickyNav
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div className="flex-1">
        <MenuGrid
          items={shop.items}
          categories={shop.categories}
          currency={shop.currency}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          cart={cart}
          onAdd={addItem}
          onUpdate={updateQty}
          onDetail={setDetailItem}
        />
      </div>

      <footer className="shop-footer">
        <button
          type="button"
          onClick={() => navigate(true, shopId)}
          className="shop-admin-link"
        >
          <Lock className="w-3.5 h-3.5" />
          Управление меню
        </button>
      </footer>

      <CartBar cart={cart} currency={shop.currency} onClick={() => setCartOpen(true)} />

      <DishSheet
        item={detailItem}
        currency={shop.currency}
        onClose={() => setDetailItem(null)}
        onAdd={addItem}
      />

      <CartBottomSheet
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        customerInfo={customerInfo}
        setCustomer={setCustomer}
        subtotal={subtotal}
        deliveryFee={shop.deliveryFee ?? 0}
        freeDeliveryFrom={shop.freeDeliveryFrom ?? 0}
        minOrder={shop.minOrder ?? 0}
        deliveryType={deliveryType}
        onDeliveryTypeChange={(type) => setCustomer({ ...customerInfo, deliveryType: type })}
        shop={shop}
        onUpdateQty={updateQty}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
      />
    </div>
  )
}

export default App
