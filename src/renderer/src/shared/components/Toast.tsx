import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type ToastType = 'success' | 'error'

interface ToastMessage {
  id: number
  type: ToastType
  message: string
}

interface ToastContextValue {
  showToast: (toast: { type: ToastType; message: string }) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const TOAST_STYLES: Record<ToastType, string> = {
  success: 'border-green-600 bg-green-600/10 text-green-700 dark:text-green-400',
  error: 'border-red-600 bg-red-600/10 text-red-700 dark:text-red-400'
}

let nextToastId = 0

function ToastItem({ type, message, onDismiss }: ToastMessage & { onDismiss: () => void }): JSX.Element {
  return (
    <div className={`flex items-center gap-3 rounded-md border px-3 py-2 text-sm shadow-lg ${TOAST_STYLES[type]}`}>
      <span>{message}</span>
      <button onClick={onDismiss} className="cursor-pointer text-current opacity-70 hover:opacity-100" aria-label="Descartar">
        ×
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }): JSX.Element {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (toast: { type: ToastType; message: string }) => {
      const id = nextToastId++
      setToasts((current) => [...current, { id, ...toast }])
      setTimeout(() => dismiss(id), 4000)
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} {...toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within a ToastProvider')
  return ctx
}
