import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, X } from 'lucide-react'

export function BottomSheet({ children, isOpen, onClose, title, onBack, footer }) {
  const heading = title ?? children?.props?.title ?? 'Корзина'
  const [drag, setDrag] = useState(0)
  const startY = useRef(null)
  const bodyRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  // пока шторка открыта, страница под ней не прокручивается
  useEffect(() => {
    if (!isOpen) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  // новый шаг начинается сверху
  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0)
  }, [heading])

  if (!isOpen) return null

  const dragStart = (e) => {
    startY.current = e.touches[0].clientY
  }
  const dragMove = (e) => {
    if (startY.current !== null) setDrag(Math.max(0, e.touches[0].clientY - startY.current))
  }
  const dragEnd = () => {
    if (drag > 90) onClose()
    startY.current = null
    setDrag(0)
  }

  return (
    <div className="sheet-overlay">
      <div className="sheet-backdrop" onClick={onClose} />
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}
      >
        <div
          className="sheet-head"
          onTouchStart={dragStart}
          onTouchMove={dragMove}
          onTouchEnd={dragEnd}
          onTouchCancel={dragEnd}
        >
          <div className="sheet-grab" />
          <div className="flex items-center gap-2">
            {onBack && (
              <button type="button" onClick={onBack} className="icon-btn" aria-label="Назад">
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="sheet-title">{heading}</h2>
            <button type="button" onClick={onClose} className="icon-btn" aria-label="Закрыть">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="sheet-body space-y-3" ref={bodyRef}>
          {children}
        </div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  )
}
