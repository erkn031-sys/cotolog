import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useShops } from './hooks/useShops'
import { useCart } from './hooks/useCart'
import { applyShopTheme } from './utils/theme'
import { cleanWhatsApp } from './utils/format'
import { ShopHeader } from './components/ShopHeader'
import { StickyNav } from './components/StickyNav'
import { MenuGrid } from './components/MenuGrid'
import { PromoAndCta } from './components/PromoAndCta'
import { BottomNav } from './components/BottomNav'
import { InfoSheet } from './components/InfoSheet'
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

function readFavorites(shopId) {
  try {
    const raw = localStorage.getItem(`favs_${shopId}`)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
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
  const [searchOpen, setSearchOpen] = useState(false)
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [activeCategory, setActiveCategory] = useState('Все')
  const [showFullCatalog, setShowFullCatalog] = useState(false)
  const [infoSheet, setInfoSheet] = useState(null) // 'promo' | 'about' | 'contacts' | null
  const [cartOpen, setCartOpen] = useState(false)
  const [detailItem, setDetailItem] = useState(null)
  const [favorites, setFavorites] = useState(() => readFavorites(shopId))
  const menuAnchorRef = useRef(null)

  useEffect(() => {
    setFavorites(readFavorites(shopId))
  }, [shopId])

  const toggleFavorite = useCallback(
    (itemId) => {
      setFavorites((prev) => {
        const next = { ...prev }
        if (next[itemId]) delete next[itemId]
        else next[itemId] = true
        try {
          localStorage.setItem(`favs_${shopId}`, JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })
    },
    [shopId]
  )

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

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat)
    setOnlyFavorites(false)
    if (cat === 'Все') {
      setShowFullCatalog(false)
    }
  }

  const scrollToMenu = () => {
    const el = menuAnchorRef.current
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleBottomNav = (tabId) => {
    if (tabId === 'home') {
      setInfoSheet(null)
      setActiveCategory('Все')
      setShowFullCatalog(false)
      setOnlyFavorites(false)
      setSearchQuery('')
      setSearchOpen(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (tabId === 'menu') {
      setInfoSheet(null)
      setActiveCategory('Все')
      setOnlyFavorites(false)
      setShowFullCatalog(true)
      setSearchOpen(true)
      setTimeout(scrollToMenu, 40)
      return
    }
    setInfoSheet(tabId)
  }

  const handleQuickOrder = () => {
    if (itemCount > 0) {
      setCartOpen(true)
      return
    }
    const waPhone = cleanWhatsApp(shop.whatsapp)
    if (!waPhone) return
    const text = encodeURIComponent(`Здравствуйте! Хочу сделать заказ из «${shop.name}».`)
    window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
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
  const activeBottomTab = infoSheet || (showFullCatalog || activeCategory !== 'Все' || searchQuery ? 'menu' : 'home')

  return (
    <div className="app-backdrop">
      <div className="app-frame">
        <ShopHeader
          shop={shop}
          showAdminShortcut={adminAuthed}
          onOpenAdmin={() => navigate(true, shopId)}
          onQuickOrder={handleQuickOrder}
        />

        <StickyNav
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchOpen={searchOpen}
          onToggleSearch={setSearchOpen}
          navAnchorRef={menuAnchorRef}
        />

        <div className="flex-1">
          <MenuGrid
            items={shop.items}
            categories={shop.categories}
            currency={shop.currency}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            showFullCatalog={showFullCatalog}
            onShowFullCatalog={() => setShowFullCatalog(true)}
            searchOpen={searchOpen}
            onToggleSearch={setSearchOpen}
            onlyFavorites={onlyFavorites}
            onToggleOnlyFavorites={setOnlyFavorites}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            cart={cart}
            onAdd={addItem}
            onUpdate={updateQty}
            onDetail={setDetailItem}
          />

          <PromoAndCta
            shop={shop}
            cartCount={itemCount}
            onOpenCart={() => setCartOpen(true)}
            onOpenPromo={() => setInfoSheet('promo')}
            onOpenAdmin={() => navigate(true, shopId)}
          />
        </div>

        <CartBar cart={cart} currency={shop.currency} onClick={() => setCartOpen(true)} />
        <BottomNav activeTab={activeBottomTab} onSelect={handleBottomNav} />

        <DishSheet
          item={detailItem}
          currency={shop.currency}
          isFavorite={detailItem ? Boolean(favorites[String(detailItem.id)]) : false}
          onToggleFavorite={toggleFavorite}
          onClose={() => setDetailItem(null)}
          onAdd={addItem}
        />

        <InfoSheet
          kind={infoSheet}
          shop={shop}
          onClose={() => setInfoSheet(null)}
          onSelectDish={(item) => setDetailItem(item)}
          onOpenAdmin={() => navigate(true, shopId)}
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
    </div>
  )
}

export default App
