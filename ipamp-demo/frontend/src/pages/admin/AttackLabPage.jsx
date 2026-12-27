import { useState } from 'react'
import { runAttackLab } from '../../api/client'
import Layout from '../../components/Layout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Stat from '../../components/Stat'
import Table from '../../components/Table'
import { Badge } from '../../components/Badge'

function outcomeCell(result) {
  if (!result) return '—'
  const ok = result.passed
  return (
    <div>
      <Badge
        label={result.outcome === 'blocked' ? 'BLOCKED' : 'SUCCEEDED'}
        color={result.outcome === 'blocked' ? 'var(--success)' : 'var(--accent2)'}
      />
      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 5 }}>
        expected {result.expected} · got {result.actual} {ok ? '✓' : '✗'}
      </div>
    </div>
  )
}

export default function AttackLabPage() {
  const [report, setReport] = useState(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  const handleRun = async () => {
    setRunning(true)
    setError('')
    try {
      setReport(await runAttackLab())
    } catch (err) {
      setError(err.message)
    } finally {
      setRunning(false)
    }
  }

  const handlePrint = () => {
    if (!report) return
    const rows = report.modes.secure.results.map((s, i) => {
      const v = report.modes.vuln.results[i]
      return `<tr>
        <td><strong>${s.name}</strong><br><small>${s.endpoint}<br>${s.payload}</small></td>
        <td>${s.outcome.toUpperCase()}<br><small>expected ${s.expected}, got ${s.actual}</small></td>
        <td>${v.outcome.toUpperCase()}<br><small>expected ${v.expected}, got ${v.actual}</small></td>
        <td>${s.passed && v.passed ? 'PASS' : 'FAIL'}</td>
      </tr>`
    }).join('')
    const win = window.open('', '_blank')
    win.document.write(`<!DOCTYPE html><html><head><title>IPAMP Attack Regression Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; color: #17211b; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        .sub { color: #555; font-size: 12px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        th, td { border: 1px solid #ccc; padding: 8px 10px; text-align: left; vertical-align: top; }
        th { background: #12241c; color: #fff; }
        small { color: #666; }
      </style></head><body>
      <h1>IPAMP SecureTrack — Attack Regression Report</h1>
      <div class="sub">Generated ${report.generated_at} · Verdict: <strong>${report.verdict}</strong> ·
      Secure mode: ${report.modes.secure.passed}/${report.modes.secure.total} attacks blocked ·
      Vuln mode: ${report.modes.vuln.passed}/${report.modes.vuln.total} attacks succeeded ·
      Run time ${(report.duration_ms / 1000).toFixed(1)}s<br>
      Attacks ran against an isolated test database seeded with demo users; production data was not touched.</div>
      <table><thead><tr><th>Attack</th><th>Secure mode</th><th>Vuln mode</th><th>Result</th></tr></thead>
      <tbody>${rows}</tbody></table>
      </body></html>`)
    win.document.close()
    win.focus()
    win.print()
  }

  const secure = report?.modes.secure
  const vuln = report?.modes.vuln

  return (
    <Layout>
      <PageHeader
        title="Attack Regression Lab"
        subtitle="Fires the 7 demo attacks at the app in both modes and checks every outcome"
        action={
          <div style={{ display: 'flex', gap: 10 }}>
            {report && <Button variant="ghost" onClick={handlePrint}>Print / Save PDF</Button>}
            <Button onClick={handleRun} disabled={running}>
              {running ? 'Running attacks...' : 'Run security tests'}
            </Button>
          </div>
        }
      />

      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
          Each run seeds an isolated test database with demo users and attacks it twice:
          once with <strong>secure mode</strong> on (every attack must be blocked) and once with
          <strong> vuln mode</strong> on (every attack must succeed, proving the test is real).
          If a future code change breaks a protection, that row flips to FAIL.
          Your real database is never touched.
        </div>
      </Card>

      {error && (
        <div style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: 13, marginBottom: 16 }}>
          Error: {error}
        </div>
      )}

      {running && (
        <div style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 13 }}>
          Running 8 checks × 2 modes...
        </div>
      )}

      {report && !running && (
        <>
          <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
            <Stat label="Secure mode — attacks blocked" value={`${secure.passed}/${secure.total}`} accent="var(--success)" />
            <Stat label="Vuln mode — attacks succeeded" value={`${vuln.passed}/${vuln.total}`} accent="var(--accent2)" />
            <Stat
              label="Regression verdict"
              value={report.verdict}
              accent={report.verdict === 'PASS' ? 'var(--success)' : 'var(--accent2)'}
            />
            <Stat label="Run time" value={`${(report.duration_ms / 1000).toFixed(1)}s`} accent="var(--accent3)" />
          </div>

          <Card>
            <Table
              cols={['Attack', 'Secure mode', 'Vuln mode', 'Result']}
              rows={secure.results.map((s, i) => {
                const v = vuln.results[i]
                const ok = s.passed && v.passed
                return [
                  <div>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--muted)', marginTop: 3 }}>
                      {s.endpoint}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{s.payload}</div>
                  </div>,
                  outcomeCell(s),
                  outcomeCell(v),
                  <Badge label={ok ? 'PASS' : 'FAIL'} color={ok ? 'var(--success)' : 'var(--accent2)'} />,
                ]
              })}
            />
          </Card>

          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 14, fontFamily: 'var(--mono)' }}>
            Generated {report.generated_at} · isolated test database · production data untouched
          </div>
        </>
      )}
    </Layout>
  )
}
