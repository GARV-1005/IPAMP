import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { loginUser, saveToken } from '../../api/client'
import AuthShell from '../../components/AuthShell'
import Button from '../../components/Button'
import FormField from '../../components/FormField'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()

    if (!form.username || !form.password) {
      setError('Please enter username and password')
      return
    }
    setError('')
    setLoading(true)

    try {
      const data = await loginUser(form.username, form.password)

      saveToken(data.token)

      login(data.user)

      navigate('/projects')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Use your IPAMP account to continue to the console.">
      <form onSubmit={handleSubmit}>
        <FormField label="Username">
          <input
            value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })}
            placeholder="your username"
            autoFocus
          />
        </FormField>

        <FormField label="Password">
          <input
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />
        </FormField>

        {error && (
          <div style={{
            color: 'var(--accent2)', background: 'var(--accent2-bg)',
            border: '1px solid var(--accent2-border)', borderRadius: 'var(--radius)',
            fontSize: 12.5, padding: '9px 12px', marginBottom: 14,
          }}>
            ⚠ {error}
          </div>
        )}

        <Button type="submit" style={{ width: '100%', padding: '11px 20px' }} disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 18, fontSize: 12.5, color: 'var(--muted)' }}>
        No account?{' '}
        <span style={{ color: 'var(--accent)', fontWeight: 600, cursor: 'pointer' }} onClick={() => navigate('/register')}>
          Register
        </span>
      </div>
    </AuthShell>
  )
}
