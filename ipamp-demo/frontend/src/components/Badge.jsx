export function Badge({ label, color = 'var(--accent)' }) {
  return (
    <span style={{
      background: `color-mix(in srgb, ${color} 10%, transparent)`,
      color,
      border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
      borderRadius: 999,
      padding: '2px 10px',
      fontSize: 11,
      fontFamily: 'var(--mono)',
      fontWeight: 500,
      letterSpacing: '.04em',
      display: 'inline-block',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  )
}

export function Tag({ text }) {
  const colorMap = {
    admin:        'var(--accent)',
    super_admin:  '#6d28a8',
    manager:      'var(--accent3)',
    employee:     'var(--success)',
    active:       'var(--success)',
    inactive:     'var(--accent2)',
    pending:      '#9a6a00',
    done:         'var(--success)',
    'in_progress': 'var(--accent3)',
    in_progress:  'var(--accent3)',
    todo:         'var(--muted)',
    error:        'var(--accent2)',
  }
  return <Badge label={text} color={colorMap[text] || 'var(--muted)'} />
}
