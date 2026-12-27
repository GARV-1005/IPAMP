import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Tag } from './Badge'
import Button from './Button'

const MAIN_LINKS = [
  { label: 'Projects', href: '/projects' },
  { label: 'My Tasks', href: '/tasks' },
  { label: 'Profile',  href: '/profile' },
]

const ADMIN_LINKS = [
  { label: 'Dashboard',  href: '/admin', exact: true },
  { label: 'Users',      href: '/admin/users' },
  { label: 'Audit Logs', href: '/admin/audit-logs' },
]

function NavLink({ item }) {
  const navigate  = useNavigate()
  const location  = useLocation()
  const active = location.pathname === item.href ||
    (!item.exact && location.pathname.startsWith(item.href + '/'))

  return (
    <div
      onClick={() => navigate(item.href)}
      style={{
        display: 'flex', alignItems: 'center',
        padding: '9px 12px', borderRadius: 6, cursor: 'pointer',
        fontSize: 13.5, fontWeight: active ? 600 : 400,
        color: active ? '#ffffff' : 'var(--sidebar-muted)',
        background: active ? 'rgba(46, 160, 113, 0.22)' : 'transparent',
        boxShadow: active ? 'inset 2px 0 0 #2ea071' : 'inset 2px 0 0 transparent',
        transition: 'all .15s', marginBottom: 2,
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'var(--sidebar-text)' } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--sidebar-muted)' } }}
    >
      {item.label}
    </div>
  )
}

function SectionLabel({ children, style }) {
  return (
    <div style={{
      fontSize: 10, fontFamily: 'var(--mono)', textTransform: 'uppercase',
      letterSpacing: '.14em', color: 'var(--sidebar-muted)',
      paddingLeft: 12, marginBottom: 8, ...style,
    }}>{children}</div>
  )
}

export default function Sidebar() {
  const { user, logout, hasRole } = useAuth()
  const roles = Array.isArray(user?.roles) && user.roles.length
    ? user.roles
    : ['Unknown']

  return (
    <div style={{
      width: 'var(--sidebar)', minHeight: '100vh',
      background: 'var(--sidebar-bg)',
      display: 'flex', flexDirection: 'column',
      padding: '26px 14px 18px', position: 'fixed', top: 0, left: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 8, marginBottom: 38 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 9, flexShrink: 0,
          background: '#0e6b4a', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 800, letterSpacing: '-.02em',
          boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.18)',
        }}>S</div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#ffffff', letterSpacing: '0.03em', lineHeight: 1.15 }}>IPAMP</div>
          <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: '#7fd6ae', marginTop: 2, letterSpacing: '0.1em', textTransform: 'uppercase' }}>SecureTrack</div>
        </div>
      </div>

      <SectionLabel>Workspace</SectionLabel>
      {MAIN_LINKS.map(l => <NavLink key={l.href} item={l} />)}

      {hasRole('admin') && (
        <>
          <SectionLabel style={{ marginTop: 26 }}>Administration</SectionLabel>
          {ADMIN_LINKS.map(l => <NavLink key={l.href} item={l} />)}
        </>
      )}

      <div style={{ marginTop: 'auto' }}>
        <div style={{
          padding: '14px', borderRadius: 8,
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.09)',
        }}>
          <div style={{ fontSize: 9.5, fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '.14em', color: 'var(--sidebar-muted)', marginBottom: 5 }}>
            Signed in as
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#ffffff' }}>{user?.username}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
            {roles.map(role => <Tag key={role} text={role} />)}
          </div>
          <Button
            variant="ghost" size="sm" onClick={logout}
            style={{ marginTop: 13, width: '100%', fontSize: 12, color: 'var(--sidebar-text)', border: '1px solid rgba(255,255,255,0.22)' }}
          >
            Sign out
          </Button>
        </div>
        <div style={{ fontSize: 9.5, fontFamily: 'var(--mono)', color: 'var(--sidebar-muted)', textAlign: 'center', marginTop: 12, letterSpacing: '.06em' }}>
          INTERNAL USE ONLY
        </div>
      </div>
    </div>
  )
}
