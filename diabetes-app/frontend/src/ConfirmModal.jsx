// ==============================================================================
// ไฟล์: frontend/src/ConfirmModal.jsx
// หน้าที่ของไฟล์:
//   ระบบหน้าต่างยืนยันและแจ้งเตือนแบบกำหนดเอง (Custom Confirmation Dialog)
//   แทนที่หน้าต่าง confirm() มาตรฐานของเบราว์เซอร์ เพื่อให้สวยงาม เข้ากับธีมสีขาว-น้ำเงินของเว็บ
//   รองรับการแจ้งเตือนเมื่อกด ลบ (Danger), แก้ไข/บันทึกข้อมูล (Primary) หรือคำเตือน (Warning)
// ==============================================================================

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

// Context สำหรับเรียกใช้หน้าต่างยืนยันจากทุกคอมโพเนนต์ภายในระบบ
const ConfirmContext = createContext(null)

/**
 * ไอคอน SVG ประจำประเภทการแจ้งเตือน (ลบ / บันทึก-แก้ไข / คำเตือน)
 */
function ModalIcon({ variant }) {
  if (variant === 'danger') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      </svg>
    )
  }
  if (variant === 'warning') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    )
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  )
}

/**
 * Provider ครอบคอมโพเนนต์หลักเพื่อให้เรียกใช้งาน useConfirm() ได้จากทุกหน้า
 */
export function ConfirmProvider({ children }) {
  const [modal, setModal] = useState(null)
  const resolverRef = useRef(null)

  const close = useCallback((result) => {
    setModal(null)
    if (resolverRef.current) {
      resolverRef.current(result)
      resolverRef.current = null
    }
  }, [])

  /**
   * เปิดหน้าต่างยืนยันแบบ Promise (คืนค่า true เมื่อกดยืนยัน, false เมื่อกดยกเลิก)
   */
  const confirmAction = useCallback((options) => {
    const opts = typeof options === 'string' ? { message: options } : (options || {})
    return new Promise((resolve) => {
      resolverRef.current = resolve
      setModal({
        title: opts.title || 'ยืนยันการดำเนินการ',
        message: opts.message || 'คุณต้องการดำเนินการต่อใช่หรือไม่?',
        confirmText: opts.confirmText || (opts.variant === 'danger' ? 'ยืนยันการลบ' : 'ยืนยัน'),
        cancelText: opts.cancelText || 'ยกเลิก',
        variant: opts.variant || 'primary'
      })
    })
  }, [])

  // รองรับการกดปุ่ม Escape เพื่อปิดหน้าต่างแจ้งเตือน
  useEffect(() => {
    if (!modal) return
    const onKey = (e) => {
      if (e.key === 'Escape') close(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modal, close])

  return (
    <ConfirmContext.Provider value={confirmAction}>
      {children}
      {modal && (
        <div className="modal-backdrop" onClick={() => close(false)} role="dialog" aria-modal="true">
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className={`modal-icon ${modal.variant}`}>
              <ModalIcon variant={modal.variant} />
            </div>
            <h3 className="modal-title">{modal.title}</h3>
            <p className="modal-desc">{modal.message}</p>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => close(false)}>
                {modal.cancelText}
              </button>
              <button
                type="button"
                className={`btn ${modal.variant === 'danger' ? 'red' : ''}`}
                onClick={() => close(true)}
                autoFocus
              >
                {modal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

/**
 * Hook สำหรับเรียกใช้งานหน้าต่างยืนยันที่ตกแต่งเข้ากับธีมเว็บไซต์
 */
export function useConfirm() {
  const ctx = useContext(ConfirmContext)
  if (!ctx) {
    throw new Error('useConfirm must be used inside ConfirmProvider')
  }
  return ctx
}
