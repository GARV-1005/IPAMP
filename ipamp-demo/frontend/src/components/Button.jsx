export default function Button({ children, onClick, variant = 'primary', size = 'md', style = {}, disabled = false }) {
  const variants = {
    primary:   { background: 'var(--accent)',    color: '#fff' },
    danger:    { background: 'var(--accent2)',   color: '#fff' },
    ghost:     { background: 'transparent',      color: 'var(--text-dim)', border: '1px solid var(--border2)' },
    subtle:    { background: 'var(--surface2)',  color: 'var(--text-dim)' },
    secondary: { background: 'transparent',      color: 'var(--accent)',   border: '1px solid var(--accent-border)' },
    success:   { background: 'var(--success)',   color: '#fff' },
  }

  const sizes = {
    md: { padding: '9px 20px',  fontSize: 14 },
    sm: { padding: '6px 14px',  fontSize: 12 },
    lg: { padding: '12px 28px', fontSize: 15 },
  }

  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        ...variants[variant] || variants.primary,
        ...sizes[size],
        ...style,
        borderRadius: 'var(--radius)',
        fontFamily: 'var(--font)',
        fontWeight: 600,
        transition: 'opacity .15s, transform .1s, box-shadow .15s',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: '0.01em',
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.opacity = '.82' }}
      onMouseLeave={e => { if (!disabled) e.currentTarget.style.opacity = '1' }}
    >
      {children}
    </button>
  )
}
