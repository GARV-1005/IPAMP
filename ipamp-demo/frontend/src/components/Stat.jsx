import Card from './Card'

export default function Stat({ label, value, accent = 'var(--accent)' }) {
  return (
    <Card style={{ flex: 1, minWidth: 120, borderTop: `3px solid ${accent}` }}>
      <div style={{
        color: 'var(--muted)',
        fontSize: 11,
        fontFamily: 'var(--mono)',
        textTransform: 'uppercase',
        letterSpacing: '.08em',
        marginBottom: 10,
      }}>
        {label}
      </div>
      <div style={{ fontSize: 34, fontWeight: 800, color: accent, letterSpacing: '-0.02em', lineHeight: 1 }}>
        {value}
      </div>
    </Card>
  )
}
