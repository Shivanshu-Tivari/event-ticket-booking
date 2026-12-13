import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { CalendarDays, LogIn, LogOut, Menu, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, isAdmin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  const navClass = ({ isActive }) => `rounded-md px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-ink text-white' : 'text-ink/70 hover:bg-warm hover:text-ink'}`

  return (
    <div className="min-h-screen bg-warm-white text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-warm-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2" aria-label="Evently home">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-emerald text-white"><CalendarDays className="h-5 w-5" /></span>
            <span className="font-display text-xl font-bold">Evently</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <NavLink to="/" className={navClass}>Discover</NavLink>
            {user && <NavLink to="/bookings" className={navClass}>My bookings</NavLink>}
            {isAdmin && <NavLink to="/admin" className={navClass}>Admin</NavLink>}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <span className="flex items-center gap-2 px-2 text-sm font-semibold"><UserRound className="h-4 w-4" />{user.name}</span>
                <button onClick={handleLogout} className="button-secondary"><LogOut className="h-4 w-4" />Logout</button>
              </>
            ) : (
              <Link to="/login" className="button-primary"><LogIn className="h-4 w-4" />Sign in</Link>
            )}
          </div>
          <button className="icon-button md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <nav className="border-t border-ink/10 px-4 py-3 md:hidden" aria-label="Mobile navigation">
            <div className="flex flex-col gap-1">
              <NavLink onClick={() => setOpen(false)} to="/" className={navClass}>Discover</NavLink>
              {user && <NavLink onClick={() => setOpen(false)} to="/bookings" className={navClass}>My bookings</NavLink>}
              {isAdmin && <NavLink onClick={() => setOpen(false)} to="/admin" className={navClass}>Admin</NavLink>}
              {user ? <button onClick={handleLogout} className="button-secondary mt-2 w-full justify-center"><LogOut className="h-4 w-4" />Logout</button> : <Link onClick={() => setOpen(false)} to="/login" className="button-primary mt-2 justify-center"><LogIn className="h-4 w-4" />Sign in</Link>}
            </div>
          </nav>
        )}
      </header>
      <main><Outlet /></main>
    </div>
  )
}
