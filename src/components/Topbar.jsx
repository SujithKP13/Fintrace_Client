import { useTheme } from '../context/ThemeContext'

export default function Topbar({
  currentPage = 'dashboard'
}) {
  const { isDark, toggle } = useTheme()

  const pageTitles = {
    dashboard: 'Analysis Dashboard',
    upload: 'Upload Statement',
    sort: 'Smart Sort',
    fraud: 'Fraud Alerts',
    geo: 'Geo Analysis',
    branch: 'Branch Intelligence',
    analytics: 'Analytics',
    reports: 'Court Reports',
    export: 'Evidence Export',
    settings: 'Settings'
  }

  return (
    <header className="ft-topbar">

      <div className="ft-topbar-left">

        <span className="ft-page-title">
          {pageTitles[currentPage]}
        </span>

        <span className="ft-case-badge">
          FIR-2024-KL-0471
        </span>

      </div>

      <div className="ft-topbar-right">

        <div className="ft-date-pill">
          <i
            className="ti ti-calendar"
            aria-hidden="true"
          />
          01 Jan – 30 Jun 2024
        </div>

        <button
          className="ft-notification-btn"
          title="Notifications"
        >
          <i
            className="ti ti-bell"
            aria-hidden="true"
          />
        </button>

        <button
          className="ft-theme-btn"
          onClick={toggle}
          aria-label={
            isDark
              ? 'Switch to light mode'
              : 'Switch to dark mode'
          }
        >
          <i
            className={`ti ${
              isDark
                ? 'ti-sun'
                : 'ti-moon'
            }`}
            aria-hidden="true"
          />
        </button>

        <button className="ft-export-btn">
          <i
            className="ti ti-download"
            aria-hidden="true"
          />
          Export Report
        </button>

        <div className="ft-user-mini">

          <div className="ft-user-avatar">
            KP
          </div>

          <div>

            <div className="ft-user-name">
              Investigator
            </div>

            <div className="ft-user-role">
              Cyber Division
            </div>

          </div>

        </div>

      </div>

    </header>
  )
}