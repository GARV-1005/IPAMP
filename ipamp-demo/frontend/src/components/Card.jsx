export default function Card({ children, style = {}, onClick, className }) {
  const isClickable = typeof onClick === 'function'

  return (
    <div
      className={className}
      onClick={onClick}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        boxShadow: 'var(--shadow)',
        transition: isClickable ? 'border-color .15s, box-shadow .15s, transform .12s' : undefined,
        cursor: isClickable ? 'pointer' : undefined,
        ...style,
      }}
      onMouseEnter={isClickable ? e => {
        e.currentTarget.style.borderColor = 'var(--border2)'
        e.currentTarget.style.boxShadow = '0 6px 24px rgba(23,33,27,0.12)'
        e.currentTarget.style.transform = 'translateY(-1px)'
      } : undefined}
      onMouseLeave={isClickable ? e => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.boxShadow = 'var(--shadow)'
        e.currentTarget.style.transform = 'translateY(0)'
      } : undefined}
    >
      {children}
    </div>
  )
}
