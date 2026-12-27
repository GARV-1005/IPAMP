import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProject, updateProject, deleteProject } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Stat from '../../components/Stat'
import { Badge } from '../../components/Badge'
import Modal from '../../components/Modal'
import FormField from '../../components/FormField'

const STATUS_COLOR = { active: 'var(--success)', pending: '#9a6a00', inactive: 'var(--accent2)', error: 'var(--accent2)' }

export default function ProjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hasRole } = useAuth()

  const canEdit = hasRole('admin') || hasRole('manager')

  const [project, setProject] = useState(null)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', description: '' })

  useEffect(() => {
    getProject(id)
      .then(data => {
        const normalized = {
          ...data,
          status: data.status || 'active',
          taskCount: data.taskCount || 0,
          docCount: data.docCount || 0,
        }

        setProject(normalized)
        setName(normalized.name)
        setEditForm({ name: normalized.name, description: normalized.description || '' })
      })
      .catch(err => {
        console.error('Failed to fetch project:', err)
        setProject({ id, name: 'Failed to load project', status: 'error' })
      })
  }, [id])

  const handleRename = async () => {
    setEditing(false)
    try {
      await updateProject(id, { name })
      setEditForm(prev => ({ ...prev, name }))
    } catch {
    }
  }

  const handleUpdateProject = async () => {
    try {
      const updated = await updateProject(id, editForm)
      setProject(prev => ({ ...prev, name: updated.name, description: updated.description }))
      setName(updated.name)
      setModalOpen(false)
    } catch (err) {
      alert(err.message)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return
    try {
      await deleteProject(id)
      navigate('/projects')
    } catch (err) {
      alert(err.message)
    }
  }

  if (!project) return (
    <Layout>
      <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)' }}>Loading...</div>
    </Layout>
  )

  return (
    <Layout>
      <div className="animate" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <span
          style={{ color: 'var(--muted)', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--mono)' }}
          onClick={() => navigate('/projects')}
        >
          ← Projects
        </span>
        <span style={{ color: 'var(--border)' }}>/</span>

        {editing ? (
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={e => e.key === 'Enter' && handleRename()}
            style={{ fontSize: 22, fontWeight: 800, width: 300 }}
            autoFocus
          />
        ) : (
          <h1
            style={{ fontSize: 26, fontWeight: 800, cursor: canEdit ? 'text' : 'default' }}
            title={canEdit ? "Click to rename" : ""}
            onClick={() => canEdit && setEditing(true)}
          >
            {name}
          </h1>
        )}

        <Badge
          label={project.status || 'unknown'}
          color={STATUS_COLOR[project.status] || 'gray'}
        />
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <Stat label="Tasks" value={project.taskCount ?? project.tasks ?? 0} />
        <Stat label="Documents" value={project.docCount ?? project.docs ?? 0} accent="var(--accent3)" />
        <Stat label="Status" value={project.status} accent={STATUS_COLOR[project.status]} />
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <Button onClick={() => navigate(`/projects/${id}/tasks`)}>◎ View Tasks</Button>
        <Button variant="subtle" onClick={() => navigate(`/projects/${id}/documents`)}>◈ View Documents</Button>
        {canEdit && (
          <>
            <Button variant="secondary" onClick={() => setModalOpen(true)}>Edit Project</Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>Delete Project</Button>
          </>
        )}
      </div>

      {modalOpen && (
        <Modal title="Edit Project" onClose={() => setModalOpen(false)}>
          <FormField label="Project Name">
            <input
              value={editForm.name}
              onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Marketing Campaign Q3"
              autoFocus
            />
          </FormField>
          <FormField label="Description">
            <textarea
              value={editForm.description}
              onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Project description or notes"
              style={{
                width: '100%',
                padding: '10px 14px',
                background: 'var(--surface2)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                color: 'var(--text)',
                fontSize: 14,
                outline: 'none',
                resize: 'vertical',
                minHeight: 100,
                fontFamily: 'inherit'
              }}
            />
          </FormField>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <Button onClick={handleUpdateProject}>Save Changes</Button>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
