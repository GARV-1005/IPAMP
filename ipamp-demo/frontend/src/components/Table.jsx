export default function Table({ cols, rows }) {
  return (
    <div style={{ overflowX: 'auto' }}>      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>

        <thead>
          <tr>
            {cols.map(col => (
              <th key={col} style={{
                textAlign: 'left',
                padding: '10px 14px',
                color: 'var(--muted)',
                background: 'var(--surface2)',
                fontFamily: 'var(--mono)',
                borderBottom: '1px solid var(--border)',
                fontWeight: 500,
                fontSize: 11,
                textTransform: 'uppercase',
                letterSpacing: '.04em',
              }}>
                {col}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              style={{ borderBottom: '1px solid var(--border)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface2)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  )
}
