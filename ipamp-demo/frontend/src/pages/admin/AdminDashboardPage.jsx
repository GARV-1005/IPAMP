import { useEffect, useState } from 'react'
import { getAdminDashboard, getAdminUsers } from '../../api/client'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import PageHeader from '../../components/PageHeader'
import Stat from '../../components/Stat'
import { Tag } from '../../components/Badge'

export default function AdminDashboardPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getAdminDashboard(), getAdminUsers()])
      .then(([dashboardData, usersData]) => {
        setUsers(usersData.users || [])
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const roleCounts = users.reduce((acc, u) => {
    const role = u.roles?.[0] || 'unknown'
    acc[role] = (acc[role] || 0) + 1
    return acc
  }, {})

  const activeUsers = users.filter(u => u.status === 'active').length
  const inactiveUsers = users.filter(u => u.status === 'inactive').length

  return (
    <Layout>
      <PageHeader title="Admin Dashboard" subtitle="System overview and key metrics" />

      {loading && <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>}
      {error && <div style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: 13 }}>Error: {error}</div>}

      {!loading && !error && (
        <>
          <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
            <Stat label="Total Users" value={users.length} />
            <Stat label="Active Users" value={activeUsers} accent="var(--accent)" />
            <Stat label="Inactive Users" value={inactiveUsers} accent="var(--accent2)" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

            <Card>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Users by Role</h3>
              {Object.keys(roleCounts).length === 0 ? (
                <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>No users found.</div>
              ) : (
                Object.entries(roleCounts).map(([role, count]) => (
                  <div key={role} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 0', borderBottom: '1px solid var(--border)',
                  }}>
                    <Tag text={role} />
                    <span style={{ fontFamily: 'var(--mono)', fontWeight: 700 }}>{count}</span>
                  </div>
                ))
              )}
            </Card>

            <Card>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Activity Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>Total accounts</span>
                  <span style={{ fontFamily: 'var(--mono)', fontWeight: 700 }}>{users.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>Active</span>
                  <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: 'var(--success)' }}>{users.filter(u => u.status === 'active').length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}>Inactive</span>
                  <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: 'var(--accent2)' }}>{users.filter(u => u.status === 'inactive').length}</span>
                </div>
              </div>
            </Card>

          </div>
        </>
      )}
    </Layout>
  )
}
