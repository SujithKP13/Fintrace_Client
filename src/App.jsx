import { useState, useEffect } from 'react'
import './index.css'
import './pages.css'
import './auth.css'

import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'

// Admin pages
import Dashboard      from './pages/admin/Dashboard'
import Upload         from './pages/admin/Upload'
import SmartSort      from './pages/admin/SmartSort'
import FraudAlerts    from './pages/admin/FraudAlerts'
import FraudEngine    from './pages/admin/FraudEngine'
import Analytics      from './pages/admin/Analytics'
import CourtReports   from './pages/admin/CourtReports'
import EvidenceExport from './pages/admin/EvidenceExport'
import AdminSettings  from './pages/admin/Settings'
import UserManagement from './pages/admin/UserManagement'
import ActivityLog    from './pages/admin/ActivityLog'

// User pages
import UserUpload    from './pages/user/UserUpload'
import UserSmartSort from './pages/user/UserSmartSort'
import UserAnalytics from './pages/user/UserAnalytics'
import UserReports   from './pages/user/UserReports'
import Login         from './pages/Login'

const ADMIN_NAV = [
  { section: 'Overview' },
  { id:'dashboard', label:'Dashboard',        icon:'ti-layout-dashboard'   },
  { section: 'Analysis' },
  { id:'upload',    label:'Upload',            icon:'ti-upload'             },
  { id:'sort',      label:'Smart sort',        icon:'ti-arrows-sort'        },
  { id:'engine',    label:'Fraud engine',      icon:'ti-cpu'                },
  { id:'alerts',    label:'Fraud alerts',      icon:'ti-shield-exclamation' },
  { id:'analytics', label:'Analytics',         icon:'ti-chart-bar'          },
  { section: 'Output' },
  { id:'reports',   label:'Court reports',     icon:'ti-file-certificate'   },
  { id:'evidence',  label:'Evidence export',   icon:'ti-table-export'       },
  { section: 'Admin' },
  { id:'users',     label:'User management',   icon:'ti-users'              },
  { id:'actlog',    label:'Activity log',      icon:'ti-list-details'       },
  { id:'settings',  label:'Settings',          icon:'ti-settings'           },
]

const USER_NAV = [
  { section: 'My work' },
  { id:'upload',    label:'Upload statement',  icon:'ti-upload'             },
  { id:'sort',      label:'Smart sort',        icon:'ti-arrows-sort'        },
  { id:'analytics', label:'Analytics',         icon:'ti-chart-bar'          },
  { id:'reports',   label:'My reports',        icon:'ti-file-certificate'   },
]

const ADMIN_PAGES = {
  dashboard: Dashboard, upload: Upload,    sort: SmartSort,
  engine:    FraudEngine, alerts: FraudAlerts, analytics: Analytics,
  reports:   CourtReports, evidence: EvidenceExport,
  users:     UserManagement, actlog: ActivityLog, settings: AdminSettings,
}
const USER_PAGES = {
  upload: UserUpload, sort: UserSmartSort,
  analytics: UserAnalytics, reports: UserReports,
}

function Sidebar({ page, setPage }) {
  const { user, logout } = useAuth()
  const { isDark, toggle } = useTheme()
  const nav = user.role === 'admin' ? ADMIN_NAV : USER_NAV
  return (
    <aside className="ft-sidebar">
      <div className="ft-logo">
        <div className="ft-logo-mark">Fin<span>Trace</span> AI</div>
        <div className="ft-logo-sub">Kerala Cyber Police</div>
      </div>
      {user.role === 'admin' && (
        <div style={{margin:'8px 12px 0',padding:'8px 10px',borderRadius:8,background:'rgba(239,68,68,0.08)',border:'0.5px solid rgba(239,68,68,0.2)',display:'flex',alignItems:'center',gap:7}}>
          <i className="ti ti-shield-check" style={{color:'#ef4444',fontSize:13}}/>
          <span style={{fontSize:10,color:'#fca5a5',fontFamily:"'DM Mono',monospace",letterSpacing:'0.8px',textTransform:'uppercase'}}>Admin access</span>
        </div>
      )}
      <nav style={{flex:1,overflowY:'auto',paddingTop:8}}>
        {nav.map((item,i) =>
          item.section ? (
            <div key={i} className="ft-nav-section">{item.section}</div>
          ) : (
            <div key={item.id} className={`ft-nav-item${page===item.id?' active':''}`} onClick={()=>setPage(item.id)}>
              <i className={`ti ${item.icon} nav-icon`}/>
              {item.label}
              {item.id === 'engine' && <span style={{marginLeft:'auto',fontSize:9,background:'rgba(59,130,246,0.2)',color:'var(--accent-blue)',padding:'1px 5px',borderRadius:3,fontFamily:"'DM Mono',monospace"}}>NEW</span>}
            </div>
          )
        )}
      </nav>
      <div className="ft-sidebar-footer">
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
          <div className="ft-avatar" style={{background:user.role==='admin'?'#dc2626':undefined}}>{user.avatar}</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:12,fontWeight:600,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user.name}</div>
            <div style={{fontSize:10,color:'var(--text-muted)',fontFamily:"'DM Mono',monospace"}}>{user.badge}</div>
          </div>
          <button className="ft-theme-btn" onClick={toggle} aria-label="Toggle theme">
            <i className={`ti ${isDark?'ti-sun':'ti-moon'}`}/>
          </button>
        </div>
        <button className="btn-ghost" style={{width:'100%',justifyContent:'center',fontSize:12}} onClick={logout}>
          <i className="ti ti-logout"/> Sign out
        </button>
      </div>
    </aside>
  )
}

function Topbar({ page }) {
  const { user } = useAuth()
  const { isDark, toggle } = useTheme()
  const nav  = user.role==='admin' ? ADMIN_NAV : USER_NAV
  const item = nav.find(n=>n.id===page)
  return (
    <header className="ft-topbar">
      <div className="ft-topbar-left">
        <span className="ft-page-title">{item?.label||'FinTrace AI'}</span>
        <span className="ft-case-badge">FIR-2024-KL-0471</span>
        {user.role==='admin' && <span className="role-badge-admin" style={{fontSize:10}}>Admin</span>}
        {user.role==='user'  && <span className="role-badge-user"  style={{fontSize:10}}>Investigator</span>}
      </div>
      <div className="ft-topbar-right">
        <div className="ft-date-pill">
          <i className="ti ti-calendar" style={{fontSize:13}}/>01 Jan – 30 Jun 2024
        </div>
        <button className="ft-theme-btn" onClick={toggle}><i className={`ti ${isDark?'ti-sun':'ti-moon'}`}/></button>
        {user.role==='admin' && <button className="ft-export-btn"><i className="ti ti-download"/> Export</button>}
      </div>
    </header>
  )
}

function AppShell() {
  const { user, trackPage } = useAuth()
  const isAdmin = user.role==='admin'
  const [page, setPage] = useState(isAdmin ? 'dashboard' : 'upload')
  useEffect(()=>{ trackPage(page) }, [page])
  const changePage = (p) => { setPage(p); trackPage(p) }
  const pages = isAdmin ? ADMIN_PAGES : USER_PAGES
  const PageComponent = pages[page] || (isAdmin ? Dashboard : UserUpload)
  return (
    <div className="ft-app">
      <Sidebar page={page} setPage={changePage}/>
      <main className="ft-main">
        <Topbar page={page}/>
        <PageComponent/>
      </main>
    </div>
  )
}

function Root() {
  const { user } = useAuth()
  return user ? <AppShell/> : <Login/>
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Root/>
      </AuthProvider>
    </ThemeProvider>
  )
}
