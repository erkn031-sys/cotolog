import React, { useState } from 'react'
import { ArrowLeft, Lock } from 'lucide-react'
import { verifyAdminPin } from '../hooks/useShops'

export function AdminLogin({ shopName, syncMode, isCustomPin, onSuccess, onBack }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!pin.trim() || checking) return
    setChecking(true)
    setError('')
    const result = await verifyAdminPin(pin, syncMode)
    setChecking(false)
    if (result.ok) {
      onSuccess(pin.trim())
    } else {
      setError(result.error || 'Неверный PIN-код')
      setPin('')
    }
  }

  return (
    <div className="admin-shell min-h-screen flex items-center justify-center p-4">
      <div className="admin-login-card w-full max-w-sm">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold mb-5"
          style={{ color: 'var(--muted)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          Вернуться в меню
        </button>

        <div className="admin-login-icon">
          <Lock className="w-6 h-6" />
        </div>

        <h1 className="text-2xl font-extrabold mt-4">Админ-панель</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          {shopName ? `Управление меню «${shopName}»` : 'Введите PIN-код для входа'}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="field-label" htmlFor="admin-pin">
              PIN-код
            </label>
            <input
              id="admin-pin"
              type="password"
              inputMode="numeric"
              autoFocus
              autoComplete="current-password"
              placeholder="••••"
              maxLength={12}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value)
                if (error) setError('')
              }}
              className={
                error
                  ? 'input is-invalid text-center tracking-[0.35em] font-bold'
                  : 'input text-center tracking-[0.35em] font-bold'
              }
            />
            {error && <p className="field-error">{error}</p>}
          </div>

          <button type="submit" disabled={checking || !pin.trim()} className="cta justify-center">
            {checking ? 'Проверяем…' : 'Войти'}
          </button>
        </form>

        {!isCustomPin && (
          <p className="text-xs text-center mt-4" style={{ color: 'var(--muted)' }}>
            PIN по умолчанию: <strong style={{ color: 'var(--ink)' }}>1234</strong>
          </p>
        )}
      </div>
    </div>
  )
}
