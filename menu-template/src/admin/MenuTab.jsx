import React, { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Pencil,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { formatPrice } from '../utils/format'

export function MenuTab({
  shop,
  onAddOpen,
  onEditOpen,
  onToggleAvailable,
  onDuplicate,
  onDelete,
  onMove,
}) {
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Все')
  const [statusFilter, setStatusFilter] = useState('all')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const stats = useMemo(() => {
    const total = shop.items.length
    const hidden = shop.items.filter((i) => i.available === false).length
    return { total, active: total - hidden, hidden }
  }, [shop.items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return shop.items.filter((item) => {
      if (categoryFilter !== 'Все' && item.category !== categoryFilter) return false
      if (statusFilter === 'active' && item.available === false) return false
      if (statusFilter === 'stopped' && item.available !== false) return false
      if (q && !`${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [shop.items, query, categoryFilter, statusFilter])

  const canReorder = !query.trim() && categoryFilter === 'Все' && statusFilter === 'all'
  const categories = ['Все', ...shop.categories]

  return (
    <div className="space-y-4">
      {/* Сводка + главная кнопка */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm flex-wrap">
          <span className="admin-stat">
            Всего: <strong>{stats.total}</strong>
          </span>
          <span className="admin-stat">
            В меню: <strong>{stats.active}</strong>
          </span>
          {stats.hidden > 0 && (
            <span className="admin-stat is-warn">
              Стоп-лист: <strong>{stats.hidden}</strong>
            </span>
          )}
        </div>

        <button type="button" onClick={onAddOpen} className="admin-btn-primary">
          <Plus className="w-4 h-4" />
          Добавить блюдо
        </button>
      </div>

      {/* Поиск и фильтры */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search
            className="absolute left-3.5 top-3.5 w-5 h-5 pointer-events-none"
            style={{ color: 'var(--muted)' }}
          />
          <input
            type="search"
            placeholder="Найти блюдо по названию или составу"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-1 top-1 w-10 h-10 grid place-items-center"
              aria-label="Очистить"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5 overflow-x-auto pb-1 flex-1 min-w-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className="chip"
                style={{ height: 34, fontSize: 13.5 }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="admin-seg-sm">
            {[
              { id: 'all', label: 'Все' },
              { id: 'active', label: 'В наличии' },
              { id: 'stopped', label: 'Стоп' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                aria-pressed={statusFilter === st.id}
                onClick={() => setStatusFilter(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Список блюд */}
      {filtered.length === 0 ? (
        <div className="panel empty py-12">
          <UtensilsCrossed className="w-9 h-9 mb-2" />
          <strong>{shop.items.length === 0 ? 'В меню пока нет блюд' : 'Ничего не найдено'}</strong>
          <p className="text-sm">
            {shop.items.length === 0
              ? 'Нажмите «Добавить блюдо», чтобы создать первую позицию.'
              : 'Попробуйте сбросить фильтры или изменить поиск.'}
          </p>
          {shop.items.length === 0 && (
            <button type="button" onClick={onAddOpen} className="admin-btn-primary mt-4">
              <Plus className="w-4 h-4" />
              Добавить первое блюдо
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item, idx) => {
            const available = item.available !== false
            const confirming = confirmDeleteId === item.id
            const hasDiscount = item.oldPrice && Number(item.oldPrice) > Number(item.price)

            return (
              <div
                key={item.id}
                className={available ? 'admin-dish-card' : 'admin-dish-card is-stopped'}
              >
                <div className="flex items-start gap-3">
                  <div className="admin-thumb">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <UtensilsCrossed className="w-5 h-5" style={{ color: 'var(--muted)' }} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-base leading-snug break-words">{item.name}</h3>
                          {item.badge && <span className="admin-badge-pill">{item.badge}</span>}
                          {!available && <span className="admin-stop-pill">Стоп-лист</span>}
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                          {item.category}
                          {item.weight ? ` · ${item.weight}` : ''}
                        </p>
                      </div>

                      <div className="text-right flex-none">
                        <p className="font-extrabold text-base whitespace-nowrap">
                          {formatPrice(item.price, shop.currency)}
                        </p>
                        {hasDiscount && (
                          <p className="dish-oldprice text-xs">
                            {formatPrice(item.oldPrice, shop.currency)}
                          </p>
                        )}
                      </div>
                    </div>

                    {item.description && (
                      <p className="text-xs mt-1.5 line-clamp-2" style={{ color: 'var(--muted)' }}>
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Панель быстрых действий */}
                <div className="admin-dish-actions">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={available}
                      aria-label={available ? 'Убрать в стоп-лист' : 'Вернуть в наличие'}
                      onClick={() => onToggleAvailable(item.id, !available)}
                      className={available ? 'admin-switch is-on' : 'admin-switch'}
                    >
                      <span />
                    </button>
                    <span className="text-xs font-semibold" style={{ color: available ? 'var(--ink)' : 'var(--danger)' }}>
                      {available ? 'В наличии' : 'В стоп-листе'}
                    </span>
                  </label>

                  <div className="flex items-center gap-1">
                    {canReorder && (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMove(item.id, -1)}
                          className="admin-icon-sm"
                          title="Поднять выше"
                          aria-label="Поднять выше"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === filtered.length - 1}
                          onClick={() => onMove(item.id, 1)}
                          className="admin-icon-sm"
                          title="Опустить ниже"
                          aria-label="Опустить ниже"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditOpen(item)}
                      className="admin-icon-sm"
                      title="Редактировать"
                      aria-label="Редактировать"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicate(item.id)}
                      className="admin-icon-sm"
                      title="Дублировать"
                      aria-label="Дублировать"
                    >
                      <Copy className="w-4 h-4" />
                    </button>

                    {confirming ? (
                      <div className="flex items-center gap-1 ml-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(item.id)
                            setConfirmDeleteId(null)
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
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="admin-icon-sm"
                        style={{ color: 'var(--danger)' }}
                        title="Удалить"
                        aria-label="Удалить"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
