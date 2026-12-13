import { AlertCircle, CalendarX2, LoaderCircle } from 'lucide-react'

export function Loader({ label = 'Loading' }) {
  return <div className="grid min-h-72 place-items-center"><div className="flex items-center gap-3 text-text-muted"><LoaderCircle className="h-5 w-5 animate-spin text-accent" /><span className="text-sm font-semibold text-text">{label}...</span></div></div>
}

export function EmptyState({ title = 'Nothing here yet', text, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent"><CalendarX2 className="h-6 w-6" /></span>
      <h2 className="font-display text-xl font-bold text-text">{title}</h2>
      {text && <p className="mt-2 text-sm text-text-muted">{text}</p>}
      <div className="mt-6">{action}</div>
    </div>
  )
}

export function ErrorState({ message, retry }) {
  return (
    <div className="mx-auto my-8 max-w-xl rounded-xl border border-danger/20 bg-danger/5 p-6">
      <div className="flex gap-3"><AlertCircle className="h-5 w-5 shrink-0 text-danger" /><div>
        <p className="font-semibold text-danger">Could not load this page</p>
        <p className="mt-1 text-sm text-text-muted">{message}</p>
        {retry && <button onClick={retry} className="mt-3 text-sm font-bold text-accent underline decoration-accent/40 hover:decoration-accent transition">Try again</button>}
      </div></div>
    </div>
  )
}
