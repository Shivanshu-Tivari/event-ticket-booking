import { AlertCircle, CalendarX2, LoaderCircle } from 'lucide-react'

export function Loader({ label = 'Loading' }) {
  return <div className="grid min-h-72 place-items-center"><div className="flex items-center gap-3 text-ink/60"><LoaderCircle className="h-5 w-5 animate-spin" /><span className="text-sm font-semibold">{label}...</span></div></div>
}

export function EmptyState({ title = 'Nothing here yet', text, action }) {
  return <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center"><span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-amber/15 text-amber"><CalendarX2 className="h-6 w-6" /></span><h2 className="font-display text-xl font-bold">{title}</h2>{text && <p className="mt-2 text-sm text-ink/60">{text}</p>}<div className="mt-5">{action}</div></div>
}

export function ErrorState({ message, retry }) {
  return <div className="mx-auto my-8 max-w-xl rounded-lg border border-red-200 bg-red-50 p-5"><div className="flex gap-3"><AlertCircle className="h-5 w-5 shrink-0 text-red-600" /><div><p className="font-semibold text-red-900">Could not load this page</p><p className="mt-1 text-sm text-red-800">{message}</p>{retry && <button onClick={retry} className="mt-3 text-sm font-bold underline">Try again</button>}</div></div></div>
}
