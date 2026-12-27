import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getDocuments, getProject, uploadDocument, downloadDocument } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Table from '../../components/Table'

export default function DocumentsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, hasRole } = useAuth()

  const [docs, setDocs] = useState([])
  const [ownerId, setOwnerId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const fileInputRef = useRef(null)

  useEffect(() => {
    getDocuments(id)
      .then(data => setDocs(data))
      .catch(err => {
        setError(err.message || 'Failed to load documents')
        setDocs([])
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    setOwnerId(null)
    getProject(id)
      .then(data => setOwnerId(data.owner_id))
      .catch(err => setError(err.message || 'Failed to load project'))
  }, [id])

  const canDownload = hasRole('admin') ||
    (ownerId !== null && user?.user_id === ownerId)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    try {
      const newDoc = await uploadDocument(id, file)
      setDocs(prev => [...prev, newDoc])
    } catch (err) {
      setError('Upload failed: ' + (err.message || 'unknown error'))
    } finally {
      setUploading(false)
      e.target.value = '' // reset input so same file can be uploaded again
    }
  }

  const handleDownload = async (doc) => {
    try {
      await downloadDocument(id, doc)
    } catch (err) {
      setError('Download failed: ' + (err.message || 'unknown error'))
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
        title="Documents"
        subtitle="View and manage project documents"
        action={
          <>
            <input
              ref={fileInputRef}
              type="file"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              {uploading ? 'Uploading...' : '↑ Upload File'}
            </Button>
          </>
        }
      />

      {error && (
        <div style={{ color: 'var(--accent2)', fontSize: 12, fontFamily: 'var(--mono)', marginBottom: 14 }}>
          ⚠ {error}
        </div>
      )}

      {loading ? (
        <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>Loading...</div>
      ) : (
        <Card>
          {docs.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>
              No documents yet. Upload one to get started.
            </div>
          ) : (
            <Table
              cols={['Filename', 'Type', 'Uploaded', ...(canDownload ? [''] : [])]}
              rows={docs.map(d => [
                <span style={{ fontWeight: 600 }}>📄 {d.filename}</span>,
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)' }}>{d.mime_type || '—'}</span>,
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{d.uploaded_at ? String(d.uploaded_at).slice(0, 10) : '—'}</span>,
                ...(canDownload ? [
                  <Button variant="ghost" size="sm" onClick={() => handleDownload(d)}>
                    Download
                  </Button>,
                ] : []),
              ])}
            />
          )}
        </Card>
      )}
    </Layout>
  )
}
