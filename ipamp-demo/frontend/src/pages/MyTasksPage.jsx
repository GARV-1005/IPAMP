import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyTasks, updateTask } from '../api/client'
import Layout from '../components/Layout'
import Card from '../components/Card'
import PageHeader from '../components/PageHeader'
import Table from '../components/Table'
import { Badge } from '../components/Badge'

const STATUS_COLOR = {
  done: 'var(--success)',
  in_progress: 'var(--accent3)',
  pending: 'var(--muted)',
}

export default function MyTasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getMyTasks()
      .then(data => setTasks(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdating(taskId)
    try {
      const updated = await updateTask(taskId, { status: newStatus })
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: updated.status } : t))
    } catch (err) {
      alert('Failed to update status: ' + err.message)
    } finally {
      setUpdating(null)
    }
  }

  const counts = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  }

  return (
    <Layout>
      <PageHeader title="My Tasks" subtitle="Tasks assigned to you across all projects" />

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          ['Total', counts.total, 'var(--text)'],
          ['Pending', counts.pending, 'var(--muted)'],
          ['In Progress', counts.inProgress, 'var(--accent3)'],
          ['Done', counts.done, 'var(--accent)'],
        ].map(([label, val, color]) => (
          <div key={label} style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '14px 20px', flex: 1, minWidth: 100,
          }}>
            <div style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color }}>{val}</div>
          </div>
        ))}
      </div>

      {loading && <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>}
      {error && <div style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: 13 }}>Error: {error}</div>}

      {!loading && !error && (
        tasks.length === 0 ? (
          <Card>
            <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>No tasks assigned to you yet.</div>
          </Card>
        ) : (
          <Card>
            <Table
              cols={['Task', 'Project ID', 'Status']}
              rows={tasks.map(t => [
                <span style={{ fontWeight: 600 }}>
                  {t.title}
                </span>,
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent3)' }}>Project #{t.project_id}</span>,
                <select
                  value={t.status}
                  disabled={updating === t.id}
                  onChange={e => handleStatusChange(t.id, e.target.value)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 'var(--radius)',
                    background: 'var(--surface2)',
                    border: `1px solid ${STATUS_COLOR[t.status] || 'var(--border)'}`,
                    color: STATUS_COLOR[t.status] || 'var(--text)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: updating === t.id ? 'wait' : 'pointer',
                    outline: 'none',
                    opacity: updating === t.id ? 0.6 : 1,
                    transition: 'border-color 0.2s',
                  }}
                >
                  <option value="pending">pending</option>
                  <option value="in_progress">in_progress</option>
                  <option value="done">done</option>
                </select>,
              ])}
            />
          </Card>
        )
      )}
    </Layout>
  )
}
