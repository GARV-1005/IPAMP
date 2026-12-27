const POINTS = [
  ['Role-based access', 'Five roles — super admin to employee — each sees only what it should.'],
  ['Audit-logged admin actions', 'Sensitive operations are recorded with who did them, and when.'],
  ['Secure vs vulnerable modes', 'The same app runs hardened or intentionally exploitable, for the demo.'],
]

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: '32px 20px',
    }}>
      <div className="animate" style={{
        display: 'flex', flexWrap: 'wrap', width: 880, maxWidth: '100%',
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{
          flex: '1 1 340px', background: 'var(--sidebar-bg)', color: 'var(--sidebar-text)',
          padding: '40px 36px', display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 30 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 10, background: '#0e6b4a', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 800,
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.18)',
            }}>S</div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#fff', letterSpacing: '0.03em', lineHeight: 1.15 }}>IPAMP</div>
              <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: '#7fd6ae', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 2 }}>
                SecureTrack
              </div>
            </div>
          </div>

          <div style={{ fontSize: 21, fontWeight: 700, color: '#fff', lineHeight: 1.3, letterSpacing: '-.01em' }}>
            Internal Project &amp; Access Management
          </div>
          <p style={{ color: 'var(--sidebar-muted)', fontSize: 13.5, marginTop: 10, lineHeight: 1.6 }}>
            Projects, tasks and documents for the team — with access controlled
            by role, and every sensitive action on record.
          </p>

          <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {POINTS.map(([head, body]) => (
              <div key={head} style={{ display: 'flex', gap: 12 }}>
                <span style={{
                  width: 7, height: 7, borderRadius: '50%', background: '#2ea071',
                  marginTop: 6, flexShrink: 0,
                }} />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#fff' }}>{head}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--sidebar-muted)', lineHeight: 1.55, marginTop: 2 }}>{body}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: 'auto', paddingTop: 32,
            fontSize: 9.5, fontFamily: 'var(--mono)', letterSpacing: '.12em',
            color: 'var(--sidebar-muted)', textTransform: 'uppercase',
          }}>
            Authorised users only
          </div>
        </div>

        <div style={{ flex: '1 1 340px', padding: '40px 38px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.02em' }}>{title}</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: '6px 0 26px' }}>{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
