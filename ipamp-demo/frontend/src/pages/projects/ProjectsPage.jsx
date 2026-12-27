import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProjects, createProject } from '../../api/client'
import { searchAdminProjects } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import FormField from '../../components/FormField'
import { Badge } from '../../components/Badge'

export default function ProjectsPage() {
  const navigate = useNavigate()
  const { hasRole } = useAuth()

  const [projects, setProjects] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')

  const fetchProjects = (query = '') => {
    setLoading(true)
    setError('')

    // Only use searchAdminProjects if query exists AND user is admin
    const request = (query && hasRole('admin'))
      ? searchAdminProjects(query)
      : getProjects()

    request
      .then(data => setProjects(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchProjects(searchQuery)
  }

  const handleCreate = async () => {
    if (!form.name.trim()) return
    try {
      const newProject = await createProject({ name: form.name, description: form.description })
      setProjects(prev => [...prev, newProject])
      setModal(false)
      setForm({ name: '', description: '' })
    } catch (err) {
      alert(err.message)
    }
  }

  // Only managers can create projects (backend enforces this too)
  const canCreate = hasRole('manager') || hasRole('admin')

  return (
    <Layout>
      <PageHeader
        title="Projects"
        subtitle="Overview of all your projects"
        action={
          <div style={{ display: 'flex', gap: 12 }}>
            {hasRole('admin') && (
              <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ padding: '6px 12px', borderRadius: 4, border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--text)' }}
                />
                <Button type="submit" size="sm">Search</Button>
              </form>
            )}
            {canCreate && <Button onClick={() => setModal(true)}>+ New Project</Button>}
          </div>
        }
      />

      {loading && <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>}
      {error && <div style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: 13 }}>Error: {error}</div>}

      {!loading && !error && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {projects.length === 0 && (
            <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>
              No projects yet.{canCreate ? ' Create one to get started.' : ''}
            </div>
          )}
          {projects.map((project, i) => (
            <Card
              key={project.id}
              style={{ cursor: 'pointer', animation: `fadeUp .35s ${i * 0.06}s ease both` }}
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{project.name}</div>
              <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--muted)' }}>
                ID: {project.id}
              </div>
            </Card>
          ))}
        </div>
      )}

      {modal && (
        <Modal title="New Project" onClose={() => setModal(false)}>
          <FormField label="Project Name">
            <input
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Marketing Campaign Q3"
              autoFocus
            />
          </FormField>
          <FormField label="Description (optional)">
            <input
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description"
            />
          </FormField>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <Button onClick={handleCreate}>Create Project</Button>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
