import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const restore = async () => {
      if (!localStorage.getItem('evently_token')) {
        setLoading(false)
        return
      }
      try {
        const currentUser = await api.me()
        setUser(currentUser)
        try {
          await api.adminDashboard()
          setIsAdmin(true)
        } catch (error) {
          setIsAdmin(error.status === 403 ? false : false)
        }
      } catch {
        localStorage.removeItem('evently_token')
        setUser(null)
        setIsAdmin(false)
      } finally {
        setLoading(false)
      }
    }
    restore()
  }, [])

  const login = async (email, password) => {
    const data = await api.login(email, password)
    localStorage.setItem('evently_token', data.access_token)
    const currentUser = await api.me()
    setUser(currentUser)
    try {
      await api.adminDashboard()
      setIsAdmin(true)
    } catch {
      setIsAdmin(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('evently_token')
    setUser(null)
    setIsAdmin(false)
  }

  return <AuthContext.Provider value={{ user, isAdmin, loading, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
