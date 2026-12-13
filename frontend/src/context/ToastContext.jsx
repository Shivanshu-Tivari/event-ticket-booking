import { createContext, useContext, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const toast = (message, type = 'success') => {
    const id = crypto.randomUUID()
    setToasts((items) => [...items, { id, message, type }])
    setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 4000)
  }

  const dismiss = (id) => setToasts((items) => items.filter((item) => item.id !== id))

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed right-4 top-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${item.type === 'error' ? 'border-danger/30 bg-surface text-danger' : 'border-success/30 bg-surface text-text'}`} role="status">
            {item.type === 'error' ? <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-danger" /> : <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />}
            <p className="flex-1 text-sm font-semibold">{item.message}</p>
            <button className="rounded p-1 hover:bg-black/5" onClick={() => dismiss(item.id)} aria-label="Dismiss notification"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() { return useContext(ToastContext) }
