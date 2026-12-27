import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProject, getProjectTasks, updateTask, deleteTask } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import { Badge } from '../../components/Badge'

const STATUS_COLOR = {
  done: 'var(--success)',
  in_progress: 'var(--accent3)',
  pending: 'var(--muted)',
}

export default function TaskDetailPage() {
  const { id, taskId } = useParams()
  const navigate = useNavigate()
  const { hasRole } = useAuth()

  const [project, setProject] = useState(null)
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getProject(id), getProjectTasks(id)])
      .then(([projData, tasksData]) => {
        setProject(projData)

        const tasks = tasksData.tasks || tasksData || []
        const found = tasks.find(t => t.id === parseInt(taskId))

        if (!found) {
          throw new Error('Task not found')
        }

        setTask(found)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [id, taskId])

  const handleUpdateStatus = async (newStatus) => {
    try {
      const updated = await updateTask(taskId, { status: newStatus })
      setTask(prev => ({ ...prev, status: updated.status }))
    } catch (err) {
      alert(err.message)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return
    try {
      await deleteTask(taskId)
      navigate(`/projects/${id}/tasks`)
    } catch (err) {
      alert(err.message)
    }
  }

  const canDelete = hasRole('admin') || hasRole('manager')

  return (
    <Layout>
      <div style={{ marginBottom: 6 }}>
        <span
          style={{ color: 'var(--muted)', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--mono)' }}
          onClick={() => navigate(`/projects/${id}/tasks`)}
        >
          ← Back to Tasks
        </span>
      </div>

      <PageHeader
        title={loading ? 'Loading...' : task?.title || 'Unknown Task'}
        subtitle={project ? `Project: ${project.name}` : 'Details'}
      />

      {loading && <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>}
      {error && <div style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: 13 }}>Error: {error}</div>}

      {!loading && !error && task && (
        <div style={{ display: 'grid', gap: 20 }}>

          <Card className="animate" style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            boxShadow: '0 8px 32px var(--shadow)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', top: -50, right: -50, width: 250, height: 250,
              background: STATUS_COLOR[task.status] || 'var(--muted)',
              opacity: 0.15, borderRadius: '50%', filter: 'blur(50px)'
            }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, position: 'relative', zIndex: 1 }}>
              <div>
                <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.02em' }}>{task.title}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Badge label={task.status.replace('_', ' ').toUpperCase()} color={STATUS_COLOR[task.status] || 'var(--muted)'} />
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--muted)' }}>
                    Task #{task.id}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, borderTop: '1px solid var(--border)', paddingTop: 24, position: 'relative', zIndex: 1 }}>
              <div>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', marginBottom: 8 }}>Assignment</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>User #{task.assigned_to}</div>
              </div>

              <div>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', marginBottom: 8 }}>Quick Actions</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select
                    value={task.status}
                    onChange={e => handleUpdateStatus(e.target.value)}
                    style={{
                      padding: '8px 12px', borderRadius: 'var(--radius)', background: 'var(--surface2)',
                      border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13, outline: 'none', cursor: 'pointer'
                    }}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
            </div>

            {canDelete && (
              <div style={{ marginTop: 32, paddingTop: 16, borderTop: '1px dashed var(--border)', position: 'relative', zIndex: 1 }}>
                <Button onClick={handleDelete} variant="secondary" style={{ color: 'var(--accent2)', borderColor: 'var(--accent2)33' }}>
                  Delete Task
                </Button>
              </div>
            )}
          </Card>

        </div>
      )}
    </Layout>
  )
}
