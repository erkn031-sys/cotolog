import React, { useState } from 'react'
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, X } from 'lucide-react'

export function CategoriesTab({ shop, onAdd, onRename, onDelete, onMove }) {
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)

  const handleAdd = (e) => {
    e.preventDefault()
    const clean = newName.trim()
    if (!clean) return
    onAdd(clean)
    setNewName('')
  }

  const startEdit = (cat) => {
    setEditing(cat)
    setEditValue(cat)
    setConfirmDelete(null)
  }

  const saveEdit = (oldName) => {
    const clean = editValue.trim()
    if (clean && clean !== oldName) {
      onRename(oldName, clean)
    }
    setEditing(null)
  }

  const countOf = (cat) => shop.items.filter((i) => i.category === cat).length

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="panel p-4 space-y-3">
        <label className="field-label mb-0" htmlFor="new-category">
          Добавить категорию
        </label>
        <div className="flex gap-2">
          <input
            id="new-category"
            type="text"
            placeholder="Например, Горячие роллы или Десерты"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="input flex-1"
          />
          <button
            type="submit"
            disabled={!newName.trim() || shop.categories.includes(newName.trim())}
            className="admin-btn-primary px-4 flex-none"
          >
            <Plus className="w-4 h-4" />
            Добавить
          </button>
        </div>
        <p className="text-xs" style={{ color: 'var(--muted)' }}>
          Порядок категорий ниже напрямую задаёт порядок разделов в меню для клиентов.
        </p>
      </form>

      <div className="panel overflow-hidden">
        {shop.categories.length === 0 ? (
          <p className="p-6 text-center text-sm" style={{ color: 'var(--muted)' }}>
            Категорий пока нет. Добавьте первую выше.
          </p>
        ) : (
          shop.categories.map((cat, idx) => {
            const count = countOf(cat)
            const isEditing = editing === cat
            const isConfirming = confirmDelete === cat

            return (
              <div key={cat} className="admin-row">
                {isEditing ? (
                  <div className="flex items-center gap-2 w-full">
                    <input
                      type="text"
                      autoFocus
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(cat)
                        if (e.key === 'Escape') setEditing(null)
                      }}
                      className="admin-input-sm flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(cat)}
                      className="admin-icon-sm"
                      style={{ color: 'var(--focus)' }}
                      aria-label="Сохранить"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="admin-icon-sm"
                      aria-label="Отмена"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-base truncate">{cat}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>
                        Блюд: {count}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 flex-none">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMove(cat, -1)}
                        className="admin-icon-sm"
                        aria-label="Выше"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === shop.categories.length - 1}
                        onClick={() => onMove(cat, 1)}
                        className="admin-icon-sm"
                        aria-label="Ниже"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="admin-icon-sm"
                        aria-label="Переименовать"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1 ml-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(cat)
                              setConfirmDelete(null)
                            }}
                            className="admin-btn-danger-xs"
                          >
                            Удалить
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="admin-btn-soft-xs"
                          >
                            Отмена
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(cat)}
                          className="admin-icon-sm"
                          style={{ color: 'var(--danger)' }}
                          aria-label="Удалить категорию"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
