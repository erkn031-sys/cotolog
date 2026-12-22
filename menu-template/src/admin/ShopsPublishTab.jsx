import React, { useRef, useState } from 'react'
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Link2,
  Plus,
  RotateCcw,
  Star,
  Store,
  Trash2,
  Upload,
} from 'lucide-react'
import { generateShopsModule } from '../utils/format'

export function ShopsPublishTab({
  shops,
  activeShopId,
  defaultShopId,
  hasLocalEdits,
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
  const [copiedCode, setCopiedCode] = useState(false)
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

  const downloadFile = (filename, content, type) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadShopsJs = () => {
    const code = generateShopsModule(shops, defaultShopId)
    downloadFile('shops.js', code, 'text/javascript;charset=utf-8')
    onToast('Файл shops.js скачан')
  }

  const handleCopyShopsJs = async () => {
    const code = generateShopsModule(shops, defaultShopId)
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(true)
      onToast('Код shops.js скопирован')
      setTimeout(() => setCopiedCode(false), 1800)
    } catch {
      onToast('Не удалось скопировать — используйте скачивание')
    }
  }

  const handleExportJson = () => {
    const json = JSON.stringify({ shops, defaultShopId }, null, 2)
    downloadFile('menu-backup.json', json, 'application/json;charset=utf-8')
    onToast('Резервная копия JSON скачана')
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
      onToast('Данные импортированы')
    } catch {
      onToast('Ошибка импорта: выберите JSON, созданный этой админкой')
    }
  }

  return (
    <div className="space-y-4">
      {/* Публикация на сайт */}
      <section className="panel p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">Публикация меню на сайт</h2>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
              Сейчас все правки сохраняются мгновенно в этом браузере. Так как сайт статический (без базы данных),
              чтобы обновления увидели все клиенты — скачайте готовый <code>shops.js</code> и замените{' '}
              <code>src/data/shops.js</code> в проекте.
            </p>
          </div>
          <span className={hasLocalEdits ? 'admin-stat is-warn flex-none' : 'admin-stat flex-none'}>
            {hasLocalEdits ? 'Есть правки' : 'Синхронно'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button type="button" onClick={handleDownloadShopsJs} className="admin-btn-primary justify-center">
            <FileCode2 className="w-4 h-4" />
            Скачать shops.js
          </button>
          <button type="button" onClick={handleCopyShopsJs} className="admin-btn-soft justify-center">
            {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedCode ? 'Скопировано!' : 'Копировать код shops.js'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t" style={{ borderColor: 'var(--line)' }}>
          <button type="button" onClick={handleExportJson} className="admin-btn-soft">
            <Download className="w-4 h-4" />
            Экспорт JSON
          </button>
          <button type="button" onClick={() => importRef.current?.click()} className="admin-btn-soft">
            <Upload className="w-4 h-4" />
            Импорт JSON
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
                Сбросить правки
              </button>
            )}
          </div>
        </div>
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
                    {isDefault && (
                      <span className="admin-badge-pill">По умолчанию</span>
                    )}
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
                        onToast(`«${s.name}» выбрано по умолчанию`)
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
    </div>
  )
}
