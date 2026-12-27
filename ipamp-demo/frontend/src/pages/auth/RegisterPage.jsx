import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerUser } from '../../api/client'
import AuthShell from '../../components/AuthShell'
import Button from '../../components/Button'
import FormField from '../../components/FormField'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()

    if (!form.username || !form.email || !form.password) {
      setError('All fields are required')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setError('')
    setLoading(true)

    try {
      await registerUser(form.username, form.email, form.password)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Create account" subtitle="Register for access to the IPAMP console.">
      {success ? (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%', margin: '0 auto 14px',
            background: 'var(--success-bg)', color: 'var(--success)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 700,
          }}>✓</div>
          <div style={{ color: 'var(--text)', fontWeight: 700, marginBottom: 6 }}>Account created!</div>
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>
            Redirecting to sign in...
          </div>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit}>
            <FormField label="Username">
              <input
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                placeholder="johndoe"
                autoFocus
              />
            </FormField>

            <FormField label="Email">
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="john@company.com"
              />
            </FormField>

            <FormField label="Password">
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="min. 6 characters"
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
              {loading ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 18, fontSize: 12.5, color: 'var(--muted)' }}>
            Already registered?{' '}
            <span style={{ color: 'var(--accent)', fontWeight: 600, cursor: 'pointer' }} onClick={() => navigate('/login')}>
              Sign in
            </span>
          </div>
        </>
      )}
    </AuthShell>
  )
}
