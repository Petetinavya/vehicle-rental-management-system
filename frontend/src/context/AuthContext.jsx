import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vrms_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('vrms_token'))
  const [loading, setLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const refreshUnreadCount = useCallback(async () => {
    if (!localStorage.getItem('vrms_token')) {
      setUnreadCount(0)
      return
    }
    try {
      const { data } = await api.get('/api/notifications/unread-count')
      setUnreadCount(data?.count || 0)
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    const onUnauth = () => {
      setUser(null)
      setToken(null)
      setUnreadCount(0)
    }
    window.addEventListener('vrms:unauthorized', onUnauth)
    return () => window.removeEventListener('vrms:unauthorized', onUnauth)
  }, [])

  useEffect(() => {
    if (token) {
      refreshUnreadCount()
    }
  }, [token, refreshUnreadCount])

  const login = async (email, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/api/auth/login', { email, password })
      localStorage.setItem('vrms_token', data.token)
      localStorage.setItem('vrms_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
      return data.user
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    try {
      const { data } = await api.post('/api/auth/register', payload)
      localStorage.setItem('vrms_token', data.token)
      localStorage.setItem('vrms_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
      return data.user
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      if (token) {
        await api.post('/api/auth/logout')
      }
    } catch {
      // ignore network errors on logout
    } finally {
      localStorage.removeItem('vrms_token')
      localStorage.removeItem('vrms_user')
      setToken(null)
      setUser(null)
      setUnreadCount(0)
    }
  }

  const updateLocalUser = (updated) => {
    const merged = { ...user, ...updated }
    localStorage.setItem('vrms_user', JSON.stringify(merged))
    setUser(merged)
  }

  const isAuthenticated = Boolean(token && user)
  const isAdmin = user?.role === 'ADMIN'

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        unreadCount,
        setUnreadCount,
        refreshUnreadCount,
        login,
        register,
        logout,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
