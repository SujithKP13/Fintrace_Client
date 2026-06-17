import { useState, useEffect } from 'react'
import { getLogs } from '../../context/AuthContext'
import { useAuth } from '../../context/AuthContext'

const ACTION_META = {
  LOGIN:       { icon:'ti-login',       color:'#3b82f6', label:'Login'         },
  LOGOUT:      { icon:'ti-logout',      color:'#64748b', label:'Logout'        },
  PAGE_VIEW:   { icon:'ti-eye',         color:'#10b981', label:'Page view'     },
  FILE_UPLOAD: { icon:'ti-upload',      color:'#a855f7', label:'File uploaded' },
  ADD_USER:    { icon:'ti-user-plus',   color:'#f59e0b', label:'User added'    },
  REMOVE_USER: { icon:'ti-user-minus',  color:'#ef4444', label:'User removed'  },
  EXPORT:      { icon:'ti-table-export',color:'#06b6d4', label:'Export'        },
}

function relTime(ts) {
  const diff = Date.now() - new Date(ts).getTime()
  const m = Math.floor(diff/60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m/60)
  if (h < 24) return `${h}h ago`
  return new Date(ts).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })
}

export default function ActivityLog() {
  const { users } = useAuth()
  const [logs,       setLogs]       = useState([])
  const [filterUser, setFilterUser] = useState('All')
  const [filterAct,  setFilterAct]  = useState('All')

  useEffect(() => {
    const refresh = () => setLogs(getLogs())
    refresh()
    const id = setInterval(refresh, 3000)
    return () => clearInterval(id)
  }, [])

  const filtered = logs.filter(l => {
    if (filterUser !== 'All' && l.userId !== filterUser) return false
    if (filterAct  !== 'All' && l.action !== filterAct)  return false
    return true
  })

  const actionTypes = [...new Set(logs.map(l=>l.action))]

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div><h1 className="page-title">Activity log</h1><p className="page-sub">Real-time log of all user actions, page views and system events</p></div>
        <button className="btn-ghost" onClick={()=>setLogs(getLogs())}><i className="ti ti-refresh"/> Refresh</button>
      </div>

      {/* Stats row */}
      <div style={{display:'flex',gap:10}}>
        {[
          {label:'Total events',    val: logs.length},
          {label:'Logins today',    val: logs.filter(l=>l.action==='LOGIN').length},
          {label:'Page views',      val: logs.filter(l=>l.action==='PAGE_VIEW').length},
          {label:'Active users',    val: new Set(logs.map(l=>l.userId)).size},
        ].map((s,i)=>(
          <div key={i} className="ft-kpi" style={{flex:1}}>
            <div className="ft-kpi-label">{s.label}</div>
            <div className="ft-kpi-value" style={{fontSize:22}}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="ft-card">
        <div className="ft-card-body" style={{display:'flex',gap:20,flexWrap:'wrap'}}>
          <div className="ss-filter-group" style={{flex:1}}>
            <label className="ss-label">Filter by user</label>
            <div className="ss-chip-row">
              <button className={`ss-chip${filterUser==='All'?' active':''}`} onClick={()=>setFilterUser('All')}>All</button>
              {users.map(u=>(
                <button key={u.id} className={`ss-chip${filterUser===u.id?' active':''}`} onClick={()=>setFilterUser(u.id)}>
                  {u.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
          <div className="ss-filter-group" style={{flex:1}}>
            <label className="ss-label">Filter by action</label>
            <div className="ss-chip-row">
              <button className={`ss-chip${filterAct==='All'?' active':''}`} onClick={()=>setFilterAct('All')}>All</button>
              {actionTypes.map(a=>(
                <button key={a} className={`ss-chip${filterAct===a?' active':''}`} onClick={()=>setFilterAct(a)}>
                  {ACTION_META[a]?.label || a}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Log feed */}
      <div className="ft-card">
        <div className="ft-card-header">
          <span className="ft-card-title">Event feed</span>
          <span className="ft-card-meta">{filtered.length} events</span>
        </div>
        <div style={{padding:0}}>
          {filtered.length === 0 ? (
            <div style={{padding:40,textAlign:'center',color:'var(--text-muted)',fontFamily:"'DM Mono',monospace",fontSize:12}}>
              No activity yet. Log in as different users to see events appear here.
            </div>
          ) : filtered.map(log => {
            const meta = ACTION_META[log.action] || { icon:'ti-point', color:'#94a3b8', label: log.action }
            const u    = users.find(u=>u.id===log.userId)
            return (
              <div key={log.id} className="al-log-row">
                <div className="al-action-icon" style={{background:`${meta.color}18`,color:meta.color}}>
                  <i className={`ti ${meta.icon}`}/>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:2}}>
                    <span style={{fontSize:13,fontWeight:600}}>{u?.name || log.userName}</span>
                    <span className={u?.role==='admin'?'role-badge-admin':'role-badge-user'} style={{fontSize:9}}>
                      {u?.role==='admin'?'Admin':'User'}
                    </span>
                    <span style={{fontSize:11,color:meta.color,fontFamily:"'DM Mono',monospace"}}>{meta.label}</span>
                  </div>
                  {log.detail && <div style={{fontSize:12,color:'var(--text-secondary)',fontFamily:"'DM Mono',monospace"}}>{log.detail}</div>}
                  <div style={{fontSize:10,color:'var(--text-muted)',fontFamily:"'DM Mono',monospace",marginTop:2}}>
                    {u?.unit} · {new Date(log.timestamp).toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{fontSize:11,color:'var(--text-muted)',fontFamily:"'DM Mono',monospace",flexShrink:0}}>
                  {relTime(log.timestamp)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
