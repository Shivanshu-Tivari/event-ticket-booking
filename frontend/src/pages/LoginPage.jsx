import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function LoginPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault(); setSubmitting(true)
    try {
      await login(form.email, form.password)
      toast('Welcome back')
      navigate(location.state?.from || '/', { replace: true })
    } catch (error) { toast(error.message, 'error') } finally { setSubmitting(false) }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white"><LogIn className="h-5 w-5" /></div>
            <span className="font-display text-2xl font-bold tracking-tight">Evently</span>
          </div>
          <Link to="/register" className="text-sm font-bold text-accent hover:text-accent-hover transition">Create account</Link>
        </div>
        <section className="rounded-2xl border border-border bg-surface p-8 shadow-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight mb-2">Welcome back</h1>
          <p className="mb-8 text-text-muted">Sign in to book and manage your events.</p>
          <form onSubmit={submit} className="space-y-5">
            <label className="flex flex-col gap-2"><span className="label">Email</span><input type="email" autoComplete="email" required className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label className="flex flex-col gap-2"><span className="label">Password</span><input type="password" autoComplete="current-password" required className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            <button disabled={submitting} className="button-primary w-full justify-center">{submitting ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <p className="mt-8 text-center text-sm text-text-muted">New here? <Link to="/register" className="font-bold text-text hover:text-text transition underline decoration-accent/40 hover:decoration-accent">Create an account</Link></p>
        </section>
        <p className="mt-6 text-center text-xs text-text-muted">© {new Date().getFullYear()} Evently</p>
      </div>
    </div>
  )
}
