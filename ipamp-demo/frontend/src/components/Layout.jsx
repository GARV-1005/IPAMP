import Sidebar from './Sidebar'
import SettingsMenu from './SettingsMenu'

export default function Layout({ children }) {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <SettingsMenu />

      <main style={{
        marginLeft: 'var(--sidebar)',
        flex: 1,
        padding: '38px 44px',
        minHeight: '100vh',
        maxWidth: 1180,
      }}>
        {children}
      </main>
    </div>
  )
}
