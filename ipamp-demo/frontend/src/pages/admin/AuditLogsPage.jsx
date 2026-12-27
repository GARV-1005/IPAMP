import { useEffect, useState } from 'react'
import { getAuditLogs } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import PageHeader from '../../components/PageHeader'
import Table from '../../components/Table'

export default function AuditLogsPage() {
  const { hasRole } = useAuth()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getAuditLogs()
      .then(data => setLogs(data.logs || []))
      .catch(err => {
        const msg =
          err.response?.data?.error ||
          err.message ||
          'Failed to load logs'

        setError(msg)
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <Layout>
      <PageHeader
        title="Audit Logs"
        subtitle="Review system activity and security events"
      />

      {!hasRole('super_admin') && (
        <div style={{
          background: '#fdf3d7', border: '1px solid #e5c15c',
          borderRadius: 'var(--radius)', padding: '12px 16px',
          marginBottom: 20, fontSize: 12, fontFamily: 'var(--mono)', color: '#8a5a00',
        }}>
          ⚠ This page requires the <strong>super_admin</strong> role.
        </div>
      )}

      {loading && <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>}

      {!loading && !error && (
        logs.length === 0 ? (
          <Card>
            <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>No audit logs yet.</div>
          </Card>
        ) : (
          <Card>
            <Table
              cols={['#', 'Action', 'Performed By', 'Target User', 'Timestamp', 'IP']}
              rows={logs.map(log => [
                <span style={{ fontFamily: 'var(--mono)', color: 'var(--muted)', fontSize: 11 }}>#{log.id}</span>,
                <span style={{ fontSize: 13 }}>{log.action}</span>,
                <span style={{ color: 'var(--accent)', fontFamily: 'var(--mono)', fontSize: 12 }}>
                  User #{log.performed_by}
                </span>,
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)' }}>
                  {log.target_user ? `#${log.target_user}` : '—'}
                </span>,
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' }}>
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                </span>,
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' }}>
                  {log.ip || '—'}
                </span>,
              ])}
            />
          </Card>
        )
      )}
    </Layout>
  )
}
