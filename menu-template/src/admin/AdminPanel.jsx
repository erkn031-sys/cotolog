import React, { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Check,
  Cloud,
  CloudOff,
  ExternalLink,
  FolderKanban,
  Loader2,
  LogOut,
  Settings,
  Store,
  UtensilsCrossed,
} from 'lucide-react'
import { MenuTab } from './MenuTab'
import { CategoriesTab } from './CategoriesTab'
import { SettingsTab } from './SettingsTab'
import { ShopsPublishTab } from './ShopsPublishTab'
import { DishFormSheet } from './DishFormSheet'

const TABS = [
  { id: 'menu', label: 'Блюда', icon: UtensilsCrossed },
  { id: 'categories', label: 'Категории', icon: FolderKanban },
  { id: 'settings', label: 'Заведение', icon: Settings },
  { id: 'shops', label: 'Заведения', icon: Store },
]

export function AdminPanel({
  store,
  activeShopId,
  onSelectShop,
  onOpenStorefront,
  onLogout,
}) {
  const [tab, setTab] = useState('menu')
  const [dishModalOpen, setDishModalOpen] = useState(false)
  const [editingDish, setEditingDish] = useState(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  const shop = store.shops[activeShopId] || store.shops[store.defaultShopId]
  const shopIds = Object.keys(store.shops)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const showToast = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2600)
  }

  const openAddDish = () => {
    setEditingDish(null)
    setDishModalOpen(true)
  }

  const openEditDish = (dish) => {
    setEditingDish(dish)
    setDishModalOpen(true)
  }

  const handleSaveDish = (data) => {
    if (editingDish) {
      store.updateDish(shop.id, editingDish.id, data)
      showToast('Блюдо сохранено')
    } else {
      store.addDish(shop.id, data)
      showToast('Блюдо добавлено')
    }
    setDishModalOpen(false)
    setEditingDish(null)
  }

  const renderSyncPill = () => {
    if (store.syncMode === 'cloud') {
      if (store.saveStatus === 'saving') {
        return (
          <span className="admin-sync-pill">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span className="hidden sm:inline">Сохраняем…</span>
          </span>
        )
      }
      if (store.saveStatus === 'error') {
        return (
          <button
            type="button"
            onClick={() => store.retrySave()}
            className="admin-sync-pill is-error"
            title={store.saveError || 'Ошибка сохранения — нажмите, чтобы повторить'}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Повторить</span>
          </button>
        )
      }
      return (
        <span className="admin-sync-pill is-ok" title="Все изменения автоматически сохраняются в облако">
          {store.saveStatus === 'saved' ? <Check className="w-3.5 h-3.5" /> : <Cloud className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{store.saveStatus === 'saved' ? 'Сохранено' : 'Облако'}</span>
        </span>
      )
    }

    if (store.syncMode === 'unconfigured') {
      return (
        <button
          type="button"
          onClick={() => setTab('shops')}
          className="admin-sync-pill is-warn"
          title="Подключите Upstash Redis в Vercel для автосохранения"
        >
          <CloudOff className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Подключить облако</span>
        </button>
      )
    }

    return null
  }

  return (
    <div className="admin-shell min-h-screen pb-16">
      <header className="admin-header">
        <div className="admin-container">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="admin-dot" aria-hidden="true" />
              {shopIds.length > 1 ? (
                <select
                  aria-label="Выбрать заведение"
                  value={shop.id}
                  onChange={(e) => onSelectShop(e.target.value)}
                  className="admin-shop-select"
                >
                  {shopIds.map((id) => (
                    <option key={id} value={id}>
                      {store.shops[id].name}
                    </option>
                  ))}
                </select>
              ) : (
                <h1 className="font-extrabold text-lg truncate">{shop.name}</h1>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-none">
              {renderSyncPill()}
              <button type="button" onClick={onOpenStorefront} className="admin-btn-soft">
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">Витрина</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="admin-icon-sm"
                title="Выйти из админки"
                aria-label="Выйти из админки"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="admin-tabs" aria-label="Разделы админки">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id ? 'page' : undefined}
                onClick={() => setTab(id)}
                className={tab === id ? 'admin-tab is-active' : 'admin-tab'}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                {id === 'shops' && store.syncMode === 'unconfigured' && <span className="admin-tab-dot" />}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="admin-container pt-4">
        {store.saveStatus === 'error' && store.saveError && (
          <div className="admin-alert is-danger mb-4 flex items-center justify-between gap-3" role="alert">
            <span>{store.saveError}</span>
            <button type="button" onClick={() => store.retrySave()} className="admin-btn-danger-xs flex-none">
              Повторить
            </button>
          </div>
        )}

        {store.storageError && (
          <div className="admin-alert is-danger mb-4" role="alert">
            {store.storageError}
          </div>
        )}

        {tab === 'menu' && (
          <MenuTab
            shop={shop}
            onAddOpen={openAddDish}
            onEditOpen={openEditDish}
            onToggleAvailable={(id, available) => {
              store.updateDish(shop.id, id, { available })
              showToast(available ? 'Блюдо снова в меню' : 'Убрано в стоп-лист')
            }}
            onDuplicate={(id) => {
              store.duplicateDish(shop.id, id)
              showToast('Копия блюда создана')
            }}
            onDelete={(id) => {
              store.deleteDish(shop.id, id)
              showToast('Блюдо удалено')
            }}
            onMove={(id, dir) => store.moveDish(shop.id, id, dir)}
          />
        )}

        {tab === 'categories' && (
          <CategoriesTab
            shop={shop}
            onAdd={(name) => {
              store.addCategory(shop.id, name)
              showToast('Категория добавлена')
            }}
            onRename={(oldName, newName) => {
              store.renameCategory(shop.id, oldName, newName)
              showToast('Категория переименована')
            }}
            onDelete={(name) => {
              store.deleteCategory(shop.id, name)
              showToast('Категория удалена')
            }}
            onMove={(name, dir) => store.moveCategory(shop.id, name, dir)}
          />
        )}

        {tab === 'settings' && (
          <SettingsTab
            shop={shop}
            syncMode={store.syncMode}
            isCustomPin={store.isCustomPin}
            onUpdateShop={(patch) => store.updateShop(shop.id, patch)}
            onToast={showToast}
          />
        )}

        {tab === 'shops' && (
          <ShopsPublishTab
            shops={store.shops}
            activeShopId={shop.id}
            defaultShopId={store.defaultShopId}
            syncMode={store.syncMode}
            serverHasData={store.serverHasData}
            lastSavedAt={store.lastSavedAt}
            onRefreshServer={async () => {
              const res = await store.refreshFromServer()
              showToast(res.ok ? 'Данные обновлены с сервера' : 'Не удалось обновить')
            }}
            onSaveNow={async () => {
              const ok = await store.retrySave()
              showToast(ok ? 'Сохранено в облако' : 'Ошибка сохранения')
            }}
            onSelectShop={onSelectShop}
            onCreateShop={store.createShop}
            onDuplicateShop={store.duplicateShop}
            onDeleteShop={store.deleteShop}
            onSetDefaultShop={store.setDefaultShopId}
            onImportData={store.importData}
            onResetDefaults={store.resetToDefaults}
            onToast={showToast}
          />
        )}
      </main>

      <DishFormSheet
        isOpen={dishModalOpen}
        dish={editingDish}
        categories={shop.categories}
        currency={shop.currency}
        onClose={() => {
          setDishModalOpen(false)
          setEditingDish(null)
        }}
        onSave={handleSaveDish}
      />

      {toast && (
        <div className="admin-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
