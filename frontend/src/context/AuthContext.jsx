import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [userType, setUserType] = useState(localStorage.getItem('userType') || '')
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    if (token) localStorage.setItem('token', token)
    else localStorage.removeItem('token')
  }, [token])

  useEffect(() => {
    if (userType) localStorage.setItem('userType', userType)
    else localStorage.removeItem('userType')
  }, [userType])

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user))
    else localStorage.removeItem('user')
  }, [user])

  const login = async (identifier, password) => {
    console.log('Login attempt:', { identifier })
    const url = '/api/v1/auth/login'
    
    try {
      const { data } = await api.post(url, { identifier, password })
      console.log('Login response:', data)
      
      const tok = data.token
      const utype = data.role // This will be ALUMNI, ORGANIZATION, or UNIVERSITY
      const obj = data.user
      
      console.log('Setting auth state:', { token: tok ? 'present' : 'missing', userType: utype, user: obj })
      
      if (!tok) {
        throw new Error('No token received from server')
      }
      
      setToken(tok)
      setUserType(utype)
      setUser(obj)
      
      return { token: tok, userType: utype, user: obj }
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    }
  }

  const register = async (role, payload) => {
    let url = ''
    if (role === 'alumni') url = '/api/v1/alumni/register'
    else if (role === 'student') url = '/api/v1/students/register'
    else if (role === 'organization') url = '/api/v1/auth/register/organization'
    else if (role === 'university') url = '/api/v1/auth/register/university'
    
    const { data } = await api.post(url, payload)
    return data
  }

  const logout = () => {
    setToken('')
    setUserType('')
    setUser(null)
  }

  const deleteAccount = async () => {
    if (!user?.enrollmentNumber || !userType) {
      throw new Error('No user logged in')
    }
    const ut = userType.toUpperCase()
    let url = ''
    if (ut === 'ALUMNI') url = `/api/v1/alumni/${user.enrollmentNumber}`
    else if (ut === 'STUDENT') url = `/api/v1/students/${user.enrollmentNumber}`
    else if (ut === 'ORGANIZATION') url = `/api/v1/organizations/${user.id}`
    else if (ut === 'UNIVERSITY') url = `/api/v1/universities/${user.id}`
    
    await api.delete(url)
    logout()
  }

  // Allow updating the current user object (frontend-only fields like social links)
  const updateUser = (updates) => {
    setUser((prev) => {
      const next = typeof updates === 'function' ? updates(prev) : { ...(prev || {}), ...(updates || {}) }
      return next
    })
  }

  // Switch account context (used when student converts to alumni)
  const switchAccount = (nextUserType, nextToken, nextUser) => {
    setUserType(nextUserType || '')
    setToken(nextToken || '')
    setUser(nextUser || null)
  }

  const value = { token, userType, user, login, register, logout, deleteAccount, updateUser, switchAccount }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
