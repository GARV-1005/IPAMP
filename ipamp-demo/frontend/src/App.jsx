import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import ExploitSpotlight from './components/ExploitSpotlight'

import LoginPage    from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

import ProfilePage  from './pages/ProfilePage'
import MyTasksPage  from './pages/MyTasksPage'

import ProjectsPage       from './pages/projects/ProjectsPage'
import ProjectDetailPage  from './pages/projects/ProjectDetailPage'
import ProjectTasksPage   from './pages/projects/ProjectTasksPage'
import TaskDetailPage     from './pages/projects/TaskDetailPage'
import DocumentsPage      from './pages/projects/DocumentsPage'

import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminUsersPage     from './pages/admin/AdminUsersPage'
import AuditLogsPage      from './pages/admin/AuditLogsPage'
import AttackLabPage      from './pages/admin/AttackLabPage'

export default function App() {
  return (
    <AuthProvider>
      <ExploitSpotlight />
      <Routes>

        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/profile" element={
          <ProtectedRoute><ProfilePage /></ProtectedRoute>
        } />

        <Route path="/tasks" element={
          <ProtectedRoute><MyTasksPage /></ProtectedRoute>
        } />

        <Route path="/projects" element={
          <ProtectedRoute><ProjectsPage /></ProtectedRoute>
        } />
        <Route path="/projects/:id" element={
          <ProtectedRoute><ProjectDetailPage /></ProtectedRoute>
        } />
        <Route path="/projects/:id/tasks" element={
          <ProtectedRoute><ProjectTasksPage /></ProtectedRoute>
        } />
        <Route path="/projects/:id/tasks/:taskId" element={
          <ProtectedRoute><TaskDetailPage /></ProtectedRoute>
        } />
        <Route path="/projects/:id/documents" element={
          <ProtectedRoute><DocumentsPage /></ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute adminOnly><AdminDashboardPage /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute adminOnly><AdminUsersPage /></ProtectedRoute>
        } />
        <Route path="/admin/audit-logs" element={
          <ProtectedRoute adminOnly><AuditLogsPage /></ProtectedRoute>
        } />
        <Route path="/admin/attack-lab" element={
          <ProtectedRoute allowedRoles={['admin', 'employee']}><AttackLabPage /></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </AuthProvider>
  )
}
