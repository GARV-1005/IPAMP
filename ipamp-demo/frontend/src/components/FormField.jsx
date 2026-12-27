export default function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{
        display: 'block',
        marginBottom: 6,
        fontSize: 11,
        fontFamily: 'var(--mono)',
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '.05em',
      }}>
        {label}
      </label>
      {children}
    </div>
  )
}
