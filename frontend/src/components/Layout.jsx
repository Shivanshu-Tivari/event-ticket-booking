import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { CalendarDays, LogIn, LogOut, Menu, Moon, Sun, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Footer from './Footer'

export default function Layout() {
  const { user, isAdmin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return (localStorage.getItem('evently_theme') || 'dark')
  })
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('evently_theme', theme)
  }, [theme])

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))

  const navClass = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-surface-hover text-accent border border-border-hover' : 'text-text-dim hover:text-text hover:bg-surface-hover'}`

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Evently home">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white"><CalendarDays className="h-5 w-5" /></div>
            <span className="font-display text-xl font-bold tracking-tight">Evently</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <NavLink to="/events" className={navClass}>Discover</NavLink>
            {user && <NavLink to="/bookings" className={navClass}>My bookings</NavLink>}
            {isAdmin && <NavLink to="/admin" className={navClass}>Admin</NavLink>}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <button onClick={toggleTheme} className="icon-button" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            {user ? (
              <>
                <span className="flex items-center gap-2 px-2.5 py-1 rounded-lg border border-border bg-surface/50 text-sm font-medium text-text"><UserRound className="h-4 w-4" />{user.name}</span>
                <button onClick={handleLogout} className="button-secondary"><LogOut className="h-4 w-4" />Sign out</button>
              </>
            ) : (
              <Link to="/login" className="button-primary"><LogIn className="h-4 w-4" />Sign in</Link>
            )}
          </div>
          <button className="icon-button md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <nav className="border-t border-border bg-bg px-4 py-3 md:hidden" aria-label="Mobile navigation">
            <div className="flex flex-col gap-1">
              <NavLink onClick={() => setOpen(false)} to="/events" className={navClass}>Discover</NavLink>
              {user && <NavLink onClick={() => setOpen(false)} to="/bookings" className={navClass}>My bookings</NavLink>}
              {isAdmin && <NavLink onClick={() => setOpen(false)} to="/admin" className={navClass}>Admin</NavLink>}
              <button onClick={toggleTheme} className="mx-2 mt-2 text-xs font-bold text-text-dim uppercase tracking-wider">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
              {user ? (
                <button onClick={handleLogout} className="button-secondary mt-2 w-full justify-center"><LogOut className="h-4 w-4" />Sign out</button>
              ) : (
                <Link onClick={() => setOpen(false)} to="/login" className="button-primary mt-2 w-full justify-center"><LogIn className="h-4 w-4" />Sign in</Link>
              )}
            </div>
          </nav>
        )}
      </header>
      <main className="flex-grow"><Outlet /></main>
      <footer className="border-t border-border bg-surface"><Footer /></footer>
    </div>
  )
}
