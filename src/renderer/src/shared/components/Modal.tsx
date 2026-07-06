import type { MouseEvent, ReactNode } from 'react'

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ open, title, onClose, children }: ModalProps): JSX.Element | null {
  if (!open) return null

  const stopPropagation = (e: MouseEvent): void => e.stopPropagation()

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-[420px] max-w-[calc(100vw-32px)] rounded-xl bg-white p-5 shadow-2xl dark:bg-neutral-900"
        onClick={stopPropagation}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            className="cursor-pointer text-xl leading-none text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
            onClick={onClose}
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}
