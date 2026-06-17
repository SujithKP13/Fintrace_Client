import { useTheme } from '../context/ThemeContext'

const navItems = [
  {
    section: 'Analysis'
  },
  {
    icon: 'ti-layout-dashboard',
    label: 'Dashboard',
    page: 'dashboard'
  },
  {
    icon: 'ti-upload',
    label: 'Upload Statement',
    page: 'upload'
  },
  {
    icon: 'ti-arrows-sort',
    label: 'Smart Sort',
    page: 'sort'
  },
  {
    icon: 'ti-shield',
    label: 'Fraud Alerts',
    page: 'fraud'
  },

  {
    section: 'Output'
  },
  {
    icon: 'ti-chart-bar',
    label: 'Analytics',
    page: 'analytics'
  },
  {
    icon: 'ti-file',
    label: 'Reports',
    page: 'reports'
  },

  {
    section: 'System'
  },
  {
    icon: 'ti-settings',
    label: 'Settings',
    page: 'settings'
  }
]

export default function Sidebar({
  currentPage,
  setCurrentPage
}) {
  const { isDark, toggle } = useTheme()

  return (
    <aside className="ft-sidebar">

      <div className="ft-logo">
        <div className="ft-logo-mark">
          Fin<span>Trace</span> AI
        </div>

        <div className="ft-logo-sub">
          Kerala Cyber Police
        </div>
      </div>

      <nav className="ft-nav">

        {navItems.map((item, index) =>

          item.section ? (

            <div
              key={index}
              className="ft-nav-section"
            >
              {item.section}
            </div>

          ) : (

            <div
              key={index}
              className={`ft-nav-item ${
                currentPage === item.page
                  ? 'active'
                  : ''
              }`}
              onClick={() =>
                setCurrentPage(item.page)
              }
            >
              <i
                className={`ti ${item.icon}`}
              />

              <span>
                {item.label}
              </span>

            </div>

          )
        )}

      </nav>

      <div className="ft-sidebar-footer">

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <div className="ft-avatar">
            KP
          </div>

          <button
            className="ft-theme-btn"
            onClick={toggle}
          >
            <i
              className={`ti ${
                isDark
                  ? 'ti-sun'
                  : 'ti-moon'
              }`}
            />
          </button>

        </div>

      </div>

    </aside>
  )
}