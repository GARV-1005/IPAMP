export default function PageHeader({ title, subtitle, action }) {
  return (
    <div
      className="animate"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 28,
      }}
    >
      <div>
        <div style={{ width: 34, height: 3, background: 'var(--accent)', borderRadius: 2, marginBottom: 10 }} />
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-.02em' }}>{title}</h1>
        {subtitle && (
          <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 13.5 }}>
            {subtitle}
          </p>
        )}
      </div>

      {action && <div>{action}</div>}
    </div>
  )
}
