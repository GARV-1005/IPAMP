import { createContext, useContext, useState, useEffect } from 'react'
import { clearToken, getToken, getProfile } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (token) {
      getProfile()
        .then(data => setUser(data))
        .catch(() => clearToken())
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  // user shape: { user_id, username, roles: ["admin"|"manager"|"employee"] }
  const login = (userData) => {
    setUser(userData)
  }

  const logout = () => {
    setUser(null)
    clearToken()
  }

  const hasRole = (role) => {
    const rolesArray = []
    if (user?.roles) rolesArray.push(...(Array.isArray(user.roles) ? user.roles : [user.roles]))
    if (user?.role) rolesArray.push(...(Array.isArray(user.role) ? user.role : [user.role]))

    const normalized = rolesArray.map(r => String(r).toLowerCase())
    // super_admin also counts as admin
    if (role === 'admin' && normalized.includes('super_admin')) return true
    return normalized.includes(String(role).toLowerCase())
  }

  let primaryRole = null
  if (Array.isArray(user?.roles)) primaryRole = user.roles[0]
  else if (typeof user?.roles === 'string') primaryRole = user.roles
  else if (Array.isArray(user?.role)) primaryRole = user.role[0]
  else if (typeof user?.role === 'string') primaryRole = user.role

  return (
    <AuthContext.Provider value={{ user, login, logout, hasRole, primaryRole, loading }}>
      {loading ? (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mono)', color: 'var(--muted)' }}>
          Loading...
        </div>
      ) : children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
