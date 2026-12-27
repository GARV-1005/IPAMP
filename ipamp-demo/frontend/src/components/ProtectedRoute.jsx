import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children, adminOnly = false, allowedRoles }) {
  const { user, hasRole } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && !hasRole('admin')) return <Navigate to="/projects" replace />
  if (allowedRoles && !allowedRoles.some((role) => hasRole(role))) {
    return <Navigate to="/projects" replace />
  }

  return children
}
