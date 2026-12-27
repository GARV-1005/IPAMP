import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMode, setMode } from '../api/client'
import { useAuth } from '../hooks/useAuth'

export default function SettingsMenu() {
  const { hasRole } = useAuth()
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [mode, setCurrentMode] = useState(null)
  const [error, setError] = useState('')
  const [switching, setSwitching] = useState(false)
  const isAdmin = hasRole('admin')
  const knownMode = mode === 'secure' || mode === 'vuln'
  const isVulnerable = mode === 'vuln'

  useEffect(() => {
    if (!isAdmin) return undefined

    let active = true
    const refreshMode = async () => {
      try {
        const data = await getMode()
        if (active) {
          setCurrentMode(data.mode)
          setError('')
        }
      } catch (err) {
        if (active) setError(err.message)
      }
    }

    refreshMode()
    const timer = window.setInterval(refreshMode, 5000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [isAdmin])

  useEffect(() => {
    if (!open) return undefined

    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [open])

  if (!isAdmin) return null

  const switchMode = async () => {
    const target = isVulnerable ? 'secure' : 'vuln'
    if (target === 'vuln' && !window.confirm(
      'Switching to vulnerable mode makes all demo vulnerabilities exploitable immediately. Continue?'
    )) return

    setSwitching(true)
    try {
      await setMode(target)
      window.location.reload()
    } catch (err) {
      window.alert(err.message)
      setSwitching(false)
    }
  }

  const rowStyle = {
    width: '100%',
    display: 'block',
    padding: '10px 12px',
    border: 'none',
    borderRadius: 8,
    background: 'transparent',
    color: 'var(--text)',
    textAlign: 'left',
    fontSize: 13.5,
    cursor: 'pointer',
  }
  const hoverRow = (event) => {
    event.currentTarget.style.background = 'var(--surface2)'
  }
  const leaveRow = (event) => {
    event.currentTarget.style.background = 'transparent'
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      style={{ position: 'fixed', top: 18, right: 22, zIndex: 1000 }}
    >
      <button
        type="button"
        aria-label="Settings"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((currentlyOpen) => !currentlyOpen)}
        onMouseEnter={(event) => {
          setOpen(true)
          event.currentTarget.style.background = 'var(--surface2)'
        }}
        onMouseLeave={(event) => {
          event.currentTarget.style.background = 'var(--surface)'
        }}
        style={{
          width: 36,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 8,
          boxShadow: 'var(--shadow)',
          color: 'var(--text)',
          fontSize: 24,
          lineHeight: 1,
        }}
      >
        ⋮
      </button>

      {open && (
        <div style={{ position: 'absolute', top: '100%', right: 0, paddingTop: 8 }}>
          <div
            role="menu"
            style={{
              minWidth: 240,
              padding: 8,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{
              padding: '8px 12px',
              color: 'var(--muted)',
              fontFamily: 'var(--mono)',
              fontSize: 10,
              letterSpacing: '.12em',
              textTransform: 'uppercase',
            }}>
              Settings
            </div>

            <div
              style={rowStyle}
              onMouseEnter={hoverRow}
              onMouseLeave={leaveRow}
            >
              <div>
                Mode:{' '}
                <span style={{
                  fontWeight: 700,
                  color: isVulnerable ? 'var(--accent2)' : 'var(--success)',
                }}>
                  {isVulnerable ? '⚠ VULNERABLE' : mode === 'secure' ? 'SECURE' : 'CHECKING...'}
                </span>
              </div>
              {error && (
                <div style={{ marginTop: 4, color: 'var(--accent2)', fontSize: 11 }}>
                  Mode status unavailable: {error}
                </div>
              )}
              {knownMode && (
                <button
                  type="button"
                  onClick={switchMode}
                  disabled={switching}
                  style={{
                    width: '100%',
                    marginTop: 8,
                    padding: '7px 8px',
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    background: 'var(--surface)',
                    color: 'var(--text)',
                    textAlign: 'left',
                    fontSize: 12.5,
                    opacity: switching ? 0.6 : 1,
                  }}
                >
                  {switching ? 'Switching...' : `Switch to ${isVulnerable ? 'secure' : 'vulnerable'}`}
                </button>
              )}
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                navigate('/admin/attack-lab')
              }}
              onMouseEnter={hoverRow}
              onMouseLeave={leaveRow}
              style={rowStyle}
            >
              Attack Lab
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
