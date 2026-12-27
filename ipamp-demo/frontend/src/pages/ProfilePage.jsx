import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getProfile } from '../api/client'
import Layout from '../components/Layout'
import Card from '../components/Card'
import PageHeader from '../components/PageHeader'
import FormField from '../components/FormField'
import Button from '../components/Button'
import { Tag } from '../components/Badge'

export default function ProfilePage() {
  const { user } = useAuth()

  const [profile, setProfile] = useState(user)
  const roles = Array.isArray(profile?.roles) && profile.roles.length
    ? profile.roles
    : ['Unknown']

  useEffect(() => {
    getProfile()
      .then(data => setProfile(data))
      .catch(() => {
        // If API fails, we already have user from AuthContext — that's fine
      })
  }, [])

  return (
    <Layout>
      <PageHeader title="My Profile" subtitle="View your account details and role" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        <Card className="animate">
          <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: 'var(--accent)22',
              border: '2px solid var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 800, color: 'var(--accent)',
            }}>
              {profile?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{profile?.username}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {roles.map(role => <Tag key={role} text={role} />)}
              </div>
            </div>
          </div>

          {[
            ['Employee ID', profile?.user_id],
            ['Username', profile?.username],
            ['Roles', roles.join(', ')],
            ['Status', profile?.status || 'Active'],
          ].map(([key, val]) => (
            <div key={key} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '10px 0', borderBottom: '1px solid var(--border)',
              fontSize: 13, fontFamily: 'var(--mono)',
            }}>
              <span style={{ color: 'var(--muted)' }}>{key}</span>
              <span>{val}</span>
            </div>
          ))}
        </Card>

      </div>
    </Layout>
  )
}
