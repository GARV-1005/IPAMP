import { useEffect, useState } from 'react'
import { getAdminUsers, searchAdminUsers, updateUserRoles, updateUserStatus, deleteUser, getAdminUser } from '../../api/client'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import Modal from '../../components/Modal'
import Card from '../../components/Card'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Table from '../../components/Table'
import { Tag } from '../../components/Badge'

export default function AdminUsersPage() {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchResult, setIsSearchResult] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [userLoading, setUserLoading] = useState(false)

  const handleUserClick = async (id) => {
    setModalOpen(true)
    setUserLoading(true)
    setSelectedUser(null)
    try {
      const data = await getAdminUser(id)
      setSelectedUser(data.user)
    } catch (err) {
      alert(`Failed to load user: ${err.message}`)
      setModalOpen(false)
    } finally {
      setUserLoading(false)
    }
  }

  const fetchUsers = (query = '') => {
    setLoading(true)
    setIsSearchResult(!!query)
    const request = query ? searchAdminUsers(query) : getAdminUsers()

    request
      .then(data => setUsers(data.users || []))
      .catch(err => {
        if (err.status === 401) {
          localStorage.removeItem('token')
          navigate('/login')
        } else {
          setError(err.message)
        }
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchUsers(searchQuery)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    fetchUsers()
  }

  const handleToggleRole = async (userId, userRoles, toggledRole) => {
    const currentRoles = Array.isArray(userRoles) ? userRoles : (userRoles ? [userRoles] : [])
    const newRoles = currentRoles.includes(toggledRole)
      ? currentRoles.filter(r => r !== toggledRole)
      : [...currentRoles, toggledRole]

    const finalRoles = newRoles.length > 0 ? newRoles : ['employee']

    try {
      await updateUserRoles(userId, finalRoles)
      setUsers(prev =>
        prev.map(u =>
          u.id === userId ? { ...u, roles: finalRoles } : u
        )
      )
    } catch (err) {
      alert(`Failed to update roles: ${err.message}`)
    }
  }

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
    setUsers(prev => prev.map(u =>
      u.id === userId ? { ...u, status: newStatus } : u
    ))
    try {
      await updateUserStatus(userId, newStatus)
    } catch (err) {
      alert(`Failed to update status: ${err.message}`)
      getAdminUsers().then(data => setUsers(data.users || []))
    }
  }

  // Delete user — backend blocks super_admin deletion
  const handleDelete = async (userId) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return
    setUsers(prev => prev.filter(u => u.id !== userId))
    try {
      await deleteUser(userId)
    } catch (err) {
      alert(`Failed to delete: ${err.message}`)
      getAdminUsers().then(data => setUsers(data.users || []))
    }
  }

  return (
    <Layout>
      <PageHeader
        title="User Management"
        subtitle="Manage user accounts, roles, and status"
        action={
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ padding: '6px 12px', borderRadius: 4, border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--text)' }}
            />
            <Button type="submit" size="sm">Search</Button>
            {isSearchResult && (
              <Button size="sm" variant="subtle" onClick={handleClearSearch}>Clear</Button>
            )}
          </form>
        }
      />

      {loading && <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>}
      {error && <div style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: 13 }}>Error: {error}</div>}

      {!loading && !error && isSearchResult && (
        <Card>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--mono)', marginBottom: 12 }}>
            {users.length} result{users.length !== 1 ? 's' : ''} found
          </div>
          {users.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>No users match your search.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {users.map(u => (
                <div
                  key={u.id}
                  onClick={() => handleUserClick(u.id)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    transition: 'background 0.15s',
                    background: 'transparent',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: 'var(--accent)', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 13, flexShrink: 0,
                  }}>
                    {u.username?.[0]?.toUpperCase() || '?'}
                  </div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{u.username}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {!loading && !error && !isSearchResult && (
        <Card>
          <Table
            cols={['ID', 'Username', 'Email', 'Role', 'Status', 'Actions']}
            rows={users.map(u => [

              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' }}>#{u.id}</span>,

              <span
                style={{ fontWeight: 700, cursor: 'pointer', color: 'var(--accent)', textDecoration: 'underline' }}
                onClick={() => handleUserClick(u.id)}
              >
                {u.username}
              </span>,

              <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)' }}>{u.email}</span>,

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {['employee', 'manager', 'admin'].map(role => (
                  <label key={role} style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={(Array.isArray(u.roles) ? u.roles : [u.roles]).includes(role)}
                      onChange={() => handleToggleRole(u.id, u.roles, role)}
                      style={{ margin: 0 }}
                    />
                    {role}
                  </label>
                ))}
              </div>,

              <Tag text={u.status} />,

              <div style={{ display: 'flex', gap: 6 }}>
                <Button
                  size="sm" variant="subtle"
                  onClick={() => handleToggleStatus(u.id, u.status)}
                  style={{ fontSize: 11 }}
                >
                  {u.status === 'active' ? 'Disable' : 'Enable'}
                </Button>
                <Button
                  size="sm" variant="danger"
                  onClick={() => handleDelete(u.id)}
                  style={{ fontSize: 11 }}
                >
                  Delete
                </Button>
              </div>,
            ])}
          />
        </Card>
      )}

      {modalOpen && (
        <Modal title="User Details" onClose={() => setModalOpen(false)}>
          {userLoading ? (
            <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13, padding: 20 }}>Loading user data...</div>
          ) : selectedUser ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div><strong style={{ display: 'inline-block', width: 80, color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase' }}>ID:</strong> <span style={{ fontFamily: 'var(--mono)' }}>{selectedUser.id}</span></div>
              <div><strong style={{ display: 'inline-block', width: 80, color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase' }}>Username:</strong> {selectedUser.username}</div>
              <div><strong style={{ display: 'inline-block', width: 80, color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase' }}>Email:</strong> {selectedUser.email}</div>
              <div><strong style={{ display: 'inline-block', width: 80, color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase' }}>Roles:</strong> {selectedUser.roles?.join(', ')}</div>
              <div><strong style={{ display: 'inline-block', width: 80, color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase' }}>Status:</strong> <Tag text={selectedUser.status} /></div>
            </div>
          ) : (
            <div style={{ color: 'var(--accent2)', padding: 20 }}>Failed to load user details.</div>
          )}
          <div style={{ marginTop: 20, textAlign: 'right' }}>
            <Button onClick={() => setModalOpen(false)}>Close</Button>
          </div>
        </Modal>
      )}

    </Layout>
  )
}
