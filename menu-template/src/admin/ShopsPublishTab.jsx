import React, { useRef, useState } from 'react'
import {
  Cloud,
  CloudOff,
  Copy,
  Download,
  Link2,
  Plus,
  RefreshCw,
  RotateCcw,
  Star,
  Store,
  Trash2,
  Upload,
} from 'lucide-react'

function formatTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export function ShopsPublishTab({
  shops,
  activeShopId,
  defaultShopId,
  syncMode,
  serverHasData,
  lastSavedAt,
  onRefreshServer,
  onSaveNow,
  onSelectShop,
  onCreateShop,
  onDuplicateShop,
  onDeleteShop,
  onSetDefaultShop,
  onImportData,
  onResetDefaults,
  onToast,
}) {
  const importRef = useRef(null)
  const [newShopName, setNewShopName] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const shopList = Object.values(shops)

  const handleCreate = (e) => {
    e.preventDefault()
    if (!newShopName.trim()) return
    const id = onCreateShop(newShopName.trim())
    setNewShopName('')
    if (id) onSelectShop(id)
    onToast('Заведение создано')
  }

  const copyLink = async (id) => {
    const url = `${window.location.origin}/?shop=${encodeURIComponent(id)}`
    try {
      await navigator.clipboard.writeText(url)
      onToast('Ссылка скопирована')
    } catch {
      onToast(url)
    }
  }

  const handleExportJson = () => {
    const json = JSON.stringify({ shops, defaultShopId }, null, 2)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'menu-backup.json'
    a.click()
    URL.revokeObjectURL(url)
    onToast('Резервная копия скачана')
  }

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      if (!parsed || typeof parsed !== 'object' || !parsed.shops) {
        throw new Error('Неверный формат файла')
      }
      const next = onImportData(parsed)
      onSelectShop(next.defaultShopId)
      onToast('Резервная копия восстановлена')
    } catch {
      onToast('Ошибка импорта: выберите JSON-бэкап этой админки')
    }
  }

  return (
    <div className="space-y-4">
      {/* Статус облака (Vercel + Upstash Redis) */}
      <section className="panel p-4 space-y-3">
        {syncMode === 'cloud' ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Cloud className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--focus)' }} />
                <div>
                  <h2 className="text-base font-extrabold">Облако подключено</h2>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                    Все изменения сохраняются автоматически и сразу появляются у всех клиентов на сайте.
                    {lastSavedAt ? ` Последнее сохранение: ${formatTime(lastSavedAt)}.` : ''}
                  </p>
                </div>
              </div>
              <span className="admin-stat is-warn flex-none">Онлайн</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {!serverHasData && (
                <button type="button" onClick={onSaveNow} className="admin-btn-primary">
                  <Cloud className="w-4 h-4" />
                  Записать стартовое меню в облако
                </button>
              )}
              <button type="button" onClick={onRefreshServer} className="admin-btn-soft">
                <RefreshCw className="w-4 h-4" />
                Обновить с сервера
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-2.5">
              <CloudOff className="w-5 h-5 mt-0.5 flex-none" style={{ color: 'var(--muted)' }} />
              <div>
                <h2 className="text-base font-extrabold">
                  {syncMode === 'local' ? 'Локальный режим' : 'Подключите облако за 2 минуты'}
                </h2>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Сейчас правки сохраняются только в этом браузере. Чтобы всё сохранялось автоматически и сразу
                  появлялось у всех клиентов без JSON и передеплоев:
                </p>
              </div>
            </div>

            <ol className="text-xs space-y-1.5 pl-4 list-decimal leading-relaxed" style={{ color: 'var(--ink)' }}>
              <li>
                Задеплойте проект на <strong>Vercel</strong> и откройте вкладку <strong>Storage → Create Database → Upstash Redis</strong> (бесплатный тариф).
              </li>
              <li>
                В <strong>Settings → Environment Variables</strong> добавьте переменную <code>ADMIN_PIN</code> со своим паролем (например, <code>5829</code>).
              </li>
              <li>
                Сделайте <strong>Redeploy</strong> — готово! После этого любая правка в админке мгновенно уходит в облако.
              </li>
            </ol>
          </>
        )}
      </section>

      {/* Управление заведениями (мульти-магазин) */}
      <section className="panel p-4 space-y-3.5">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4" style={{ color: 'var(--focus)' }} />
          <h2 className="text-base font-extrabold">Заведения ({shopList.length})</h2>
        </div>

        <div className="space-y-2">
          {shopList.map((s) => {
            const isActive = s.id === activeShopId
            const isDefault = s.id === defaultShopId
            const confirming = confirmDeleteId === s.id

            return (
              <div
                key={s.id}
                className={isActive ? 'admin-shop-item is-active' : 'admin-shop-item'}
              >
                <button
                  type="button"
                  onClick={() => onSelectShop(s.id)}
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm truncate">{s.name}</span>
                    {isDefault && <span className="admin-badge-pill">Основное</span>}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    /?shop={s.id} · Блюд: {s.items.length}
                  </p>
                </button>

                <div className="flex items-center gap-1 flex-none">
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => {
                        onSetDefaultShop(s.id)
                        onToast(`«${s.name}» выбрано основным`)
                      }}
                      className="admin-icon-sm"
                      title="Сделать основным"
                      aria-label="Сделать основным"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => copyLink(s.id)}
                    className="admin-icon-sm"
                    title="Скопировать ссылку"
                    aria-label="Скопировать ссылку"
                  >
                    <Link2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const newId = onDuplicateShop(s.id)
                      if (newId) onSelectShop(newId)
                      onToast('Копия заведения создана')
                    }}
                    className="admin-icon-sm"
                    title="Дублировать"
                    aria-label="Дублировать"
                  >
                    <Copy className="w-4 h-4" />
                  </button>

                  {shopList.length > 1 &&
                    (confirming ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteShop(s.id)
                            setConfirmDeleteId(null)
                            onToast('Заведение удалено')
                          }}
                          className="admin-btn-danger-xs"
                        >
                          Удалить
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="admin-btn-soft-xs"
                        >
                          Отмена
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(s.id)}
                        className="admin-icon-sm"
                        style={{ color: 'var(--danger)' }}
                        title="Удалить заведение"
                        aria-label="Удалить заведение"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ))}
                </div>
              </div>
            )
          })}
        </div>

        <form onSubmit={handleCreate} className="flex gap-2 pt-2">
          <input
            type="text"
            placeholder="Название нового заведения (например, Burger House)"
            value={newShopName}
            onChange={(e) => setNewShopName(e.target.value)}
            className="input flex-1"
          />
          <button type="submit" disabled={!newShopName.trim()} className="admin-btn-primary px-4 flex-none">
            <Plus className="w-4 h-4" />
            Создать
          </button>
        </form>
      </section>

      {/* Необязательная резервная копия — спрятана под спойлер, чтобы не мешала */}
      <details className="panel p-4">
        <summary className="text-sm font-bold cursor-pointer select-none" style={{ color: 'var(--muted)' }}>
          Резервная копия и сброс
        </summary>
        <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t" style={{ borderColor: 'var(--line)' }}>
          <button type="button" onClick={handleExportJson} className="admin-btn-soft">
            <Download className="w-4 h-4" />
            Скачать бэкап
          </button>
          <button type="button" onClick={() => importRef.current?.click()} className="admin-btn-soft">
            <Upload className="w-4 h-4" />
            Восстановить
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImportJson} />

          <div className="ml-auto">
            {confirmReset ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults()
                    setConfirmReset(false)
                    onToast('Сброшено к исходным данным')
                  }}
                  className="admin-btn-danger-xs"
                >
                  Да, сбросить
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="admin-btn-soft-xs">
                  Отмена
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="admin-btn-soft"
                style={{ color: 'var(--danger)' }}
              >
                <RotateCcw className="w-4 h-4" />
                Сбросить меню
              </button>
            )}
          </div>
        </div>
      </details>
    </div>
  )
}
