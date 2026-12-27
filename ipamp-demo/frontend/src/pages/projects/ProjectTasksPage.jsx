import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProjectTasks, createTask, deleteTask } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import FormField from '../../components/FormField'
import Table from '../../components/Table'
import { Badge } from '../../components/Badge'

const STATUS_COLOR = {
  done: 'var(--success)',
  in_progress: 'var(--accent3)',
  pending: 'var(--muted)',
}

export default function ProjectTasksPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hasRole } = useAuth()

  const [tasks, setTasks] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ title: '', assigned_to: '', status: 'pending' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getProjectTasks(id)
      .then(data => setTasks(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  const handleCreate = async () => {
    if (!form.title.trim() || !form.assigned_to) return
    try {
      const newTask = await createTask(id, {
        title: form.title,
        assigned_to: parseInt(form.assigned_to),
        status: form.status,
      })
      setTasks(prev => [...prev, newTask])
      setModal(false)
      setForm({ title: '', assigned_to: '', status: 'pending' })
    } catch (err) {
      alert(err.message)
    }
  }

  const canCreate = hasRole('manager') || hasRole('admin')
  const canDelete = hasRole('admin') || hasRole('manager')

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"? This cannot be undone.`)) return
    try {
      await deleteTask(task.id)
      setTasks(prev => prev.filter(t => t.id !== task.id))
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <Layout>
      <div style={{ marginBottom: 6 }}>
        <span
          style={{ color: 'var(--muted)', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--mono)' }}
          onClick={() => navigate(`/projects/${id}`)}
        >
          ← Project Detail
        </span>
      </div>

      <PageHeader
        title="Tasks"
        subtitle="Manage and track tasks for this project"
        action={canCreate ? <Button onClick={() => setModal(true)}>+ Add Task</Button> : null}
      />

      {loading && <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>}
      {error && <div style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: 13 }}>Error: {error}</div>}

      {!loading && !error && (
        <Card>
          {tasks.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>No tasks yet.</div>
          ) : (
            <Table
              cols={canDelete ? ['Title', 'Assigned To (ID)', 'Status', ''] : ['Title', 'Assigned To (ID)', 'Status']}
              rows={tasks.map(t => [
                <span
                  style={{ fontWeight: 600, color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}
                  onClick={() => navigate(`/projects/${id}/tasks/${t.id}`)}
                >
                  {t.title}
                </span>,
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>User #{t.assigned_to}</span>,
                <Badge label={t.status} color={STATUS_COLOR[t.status] || 'var(--muted)'} />,
                ...(canDelete ? [
                  <Button variant="danger" size="sm" onClick={() => handleDelete(t)}>Delete</Button>,
                ] : []),
              ])}
            />
          )}
        </Card>
      )}

      {modal && (
        <Modal title="Assign Task" onClose={() => setModal(false)}>
          <FormField label="Task Title">
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="What needs to be done?" autoFocus />
          </FormField>
          <FormField label="Assign To (User ID)">
            <input
              type="number"
              value={form.assigned_to}
              onChange={e => setForm({ ...form, assigned_to: e.target.value })}
              placeholder="Enter the user's ID number"
            />
          </FormField>
          <FormField label="Status">
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="pending">pending</option>
              <option value="in_progress">in_progress</option>
              <option value="done">done</option>
            </select>
          </FormField>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>
            You can find user IDs under Admin → Users.
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button onClick={handleCreate}>Create Task</Button>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
