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
    event.preventEvent?.()
    event.preventDefault(); setSubmitting(true)
    try {
      await login(form.email, form.password)
      toast('Welcome back')
      navigate(location.state?.from || '/', { replace: true })
    } catch (error) { toast(error.message, 'error') } finally { setSubmitting(false) }
  }

  return <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center px-4 py-10 sm:px-6"><section className="mx-auto w-full max-w-md rounded-lg border border-ink/10 bg-white p-6 sm:p-8"><div className="mb-7"><span className="grid h-10 w-10 place-items-center rounded-md bg-emerald text-white"><LogIn className="h-5 w-5" /></span><h1 className="mt-4 font-display text-3xl font-bold">Welcome back</h1><p className="mt-2 text-sm text-ink/60">Sign in to book and manage events.</p></div><form onSubmit={submit} className="space-y-4"><label><span className="label">Email</span><input type="email" autoComplete="email" required className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label><span className="label">Password</span><input type="password" autoComplete="current-password" required className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label><button disabled={submitting} className="button-primary w-full justify-center">{submitting ? 'Signing in...' : 'Sign in'}</button></form><p className="mt-5 text-center text-sm text-ink/60">New here? <Link to="/register" className="font-bold text-emerald">Create an account</Link></p></section></div>
}
