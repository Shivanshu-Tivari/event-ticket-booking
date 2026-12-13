import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function RegisterPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault(); setSubmitting(true)
    try {
      await api.register(form)
      await login(form.email, form.password)
      toast('Account created')
      navigate('/')
    } catch (error) { toast(error.message, 'error') } finally { setSubmitting(false) }
  }

  return <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center px-4 py-10 sm:px-6"><section className="mx-auto w-full max-w-md rounded-lg border border-ink/10 bg-white p-6 sm:p-8"><div className="mb-7"><span className="grid h-10 w-10 place-items-center rounded-md bg-emerald text-white"><UserPlus className="h-5 w-5" /></span><h1 className="mt-4 font-display text-3xl font-bold">Create account</h1><p className="mt-2 text-sm text-ink/60">Join Evently and reserve your seat.</p></div><form onSubmit={submit} className="space-y-4"><label><span className="label">Name</span><input required minLength="1" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label><span className="label">Email</span><input type="email" required className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label><span className="label">Password</span><input type="password" required minLength="8" autoComplete="new-password" className="field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><span className="mt-1 block text-xs text-ink/50">At least 8 characters</span></label><button disabled={submitting} className="button-primary w-full justify-center">{submitting ? 'Creating account...' : 'Create account'}</button></form><p className="mt-5 text-center text-sm text-ink/60">Already registered? <Link to="/login" className="font-bold text-emerald">Sign in</Link></p></section></div>
}
