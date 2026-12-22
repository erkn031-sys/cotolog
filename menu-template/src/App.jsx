import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useShops } from './hooks/useShops'
import { useCart } from './hooks/useCart'
import { applyShopTheme } from './utils/theme'
import { HomeView } from './components/HomeView'
import { MenuView } from './components/MenuView'
import { CartView } from './components/CartView'
import { AboutView } from './components/AboutView'
import { BottomNav } from './components/BottomNav'
import { InfoSheet } from './components/InfoSheet'
import { DishSheet } from './components/DishSheet'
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

  const [screen, setScreen] = useState('home') // 'home' | 'menu' | 'cart' | 'about'
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState('Все')
  const [infoSheet, setInfoSheet] = useState(null) // 'drawer' | 'delivery' | 'hours' | 'contacts' | null
  const [detailItem, setDetailItem] = useState(null)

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
    document.title = route.isAdmin ? `Админка — ${shop.name}` : `${shop.name} — ${shop.tagline || 'Меню'}`
  }, [route.isAdmin, shop.name, shop.tagline])

  const navigate = (nextIsAdmin, nextShopId = shopId) => {
    const query =
      nextShopId && nextShopId !== store.defaultShopId
        ? `?shop=${encodeURIComponent(nextShopId)}`
        : ''
    const url = `${nextIsAdmin ? '/admin' : '/'}${query}`
    window.history.pushState({}, '', url)
    setRoute({ isAdmin: nextIsAdmin, shopParam: nextShopId })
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

  const handleBottomSelect = (tab) => {
    setInfoSheet(null)
    if (tab === 'home') {
      setScreen('home')
      return
    }
    if (tab === 'cart') {
      setScreen('cart')
      return
    }
    if (tab === 'about') {
      setScreen('about')
    }
  }

  return (
    <div className="app-backdrop">
      <div className="app-shell">
        <div className="app-stage" key={screen}>
          {screen === 'home' && (
            <HomeView
              shop={shop}
              onGoMenu={() => setScreen('menu')}
              onOpenDrawer={() => setInfoSheet('drawer')}
              onOpenInfo={(kind) => setInfoSheet(kind)}
            />
          )}

          {screen === 'menu' && (
            <MenuView
              shop={shop}
              categories={categories}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchOpen={searchOpen}
              onToggleSearch={setSearchOpen}
              cart={cart}
              onAdd={addItem}
              onUpdate={updateQty}
              onDetail={setDetailItem}
              onBack={() => setScreen('home')}
            />
          )}

          {screen === 'cart' && (
            <CartView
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
              onBack={() => setScreen('menu')}
              onGoMenu={() => setScreen('menu')}
            />
          )}

          {screen === 'about' && (
            <AboutView
              shop={shop}
              onBack={() => setScreen('home')}
              onOpenAdmin={() => navigate(true, shopId)}
            />
          )}
        </div>

        {/* Всегда неподвижная нижняя панель — не двигается при скролле */}
        <BottomNav activeTab={screen} cartCount={itemCount} onSelect={handleBottomSelect} />

        <DishSheet
          item={detailItem}
          currency={shop.currency}
          onClose={() => setDetailItem(null)}
          onAdd={addItem}
        />

        <InfoSheet
          kind={infoSheet}
          shop={shop}
          onClose={() => setInfoSheet(null)}
          onGoMenu={() => setScreen('menu')}
          onGoCart={() => setScreen('cart')}
          onGoAbout={() => setScreen('about')}
          onOpenAdmin={() => navigate(true, shopId)}
        />
      </div>
    </div>
  )
}

export default App
