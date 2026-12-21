import React from 'react'
import { X, Plus, Minus, Trash2, CheckCircle2, Loader2 } from 'lucide-react'

export function BottomSheet({ children, isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div className="bottom-sheet-overlay">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="bottom-sheet">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-gray-900">{children?.props?.title || 'Корзина'}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">{children}</div>
      </div>
    </div>
  )
}