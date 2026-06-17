import { useAuth } from '../../context/AuthContext'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useTheme } from '../../context/ThemeContext'

const USER_DATA = {
  u002: {
    monthly:    [{month:'Jan',total:12,amount:4.2},{month:'Feb',total:9,amount:3.1},{month:'Mar',total:18,amount:8.5},{month:'Apr',total:14,amount:6.2},{month:'May',total:11,amount:3.8},{month:'Jun',total:16,amount:5.4}],
    fraudTypes: [{name:'Crypto transfer',value:2,color:'#3b82f6'},{name:'Layering',value:1,color:'#a855f7'}],
    kpi: { total:80, flagged:3, exposure:'₹17.4L', risk:87 },
  },
  u003: {
    monthly:    [{month:'Jan',total:5,amount:1.1},{month:'Feb',total:8,amount:2.2},{month:'Mar',total:6,amount:1.8},{month:'Apr',total:9,amount:3.4},{month:'May',total:7,amount:2.1},{month:'Jun',total:10,amount:3.5}],
    fraudTypes: [{name:'UPI fraud',value:1,color:'#ef4444'},{name:'Dormant',value:1,color:'#f59e0b'}],
    kpi: { total:45, flagged:2, exposure:'₹2.75L', risk:58 },
  },
}

function Tooltip2({ active, payload, label }) {
  if (!active||!payload?.length) return null
  return (
    <div style={{background:'var(--bg-card)',border:'0.5px solid var(--border-card)',borderRadius:8,padding:'8px 12px',fontSize:11,fontFamily:"'DM Mono',monospace"}}>
      <div style={{color:'var(--text-primary)',fontWeight:600,marginBottom:4}}>{label}</div>
      {payload.map(p=><div key={p.dataKey} style={{color:p.color||p.fill||'var(--accent-blue)',marginBottom:2}}>{p.name}: {p.value}</div>)}
    </div>
  )
}

export default function UserAnalytics() {
  const { user } = useAuth()
  const { isDark } = useTheme()
  const data  = USER_DATA[user.id]
  const ax    = isDark ? 'rgba(255,255,255,0.3)' : '#94a3b8'
  const gr    = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
  const total = data?.fraudTypes.reduce((s,f)=>s+f.value,0)||0

  if (!data) return (
    <div className="page-wrap">
      <div className="page-header"><div><h1 className="page-title">Analytics</h1><p className="page-sub">Your statement analytics</p></div></div>
      <div className="ft-card"><div className="ft-card-body" style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>
        <i className="ti ti-chart-bar" style={{fontSize:32,display:'block',marginBottom:12}}/>Upload a bank statement first to see analytics.
      </div></div>
    </div>
  )

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div><h1 className="page-title">Analytics</h1><p className="page-sub">Analysis of your uploaded statements — private to you</p></div>
        <button className="btn-primary"><i className="ti ti-table-export"/> Export data</button>
      </div>

      <div className="ft-kpi-grid">
        <div className="ft-kpi"><div className="ft-kpi-top-bar" style={{background:'#3b82f6'}}/><div className="ft-kpi-label">Total transactions</div><div className="ft-kpi-value">{data.kpi.total}</div><div className="ft-kpi-sub">in your statements</div><i className="ti ti-arrows-exchange ft-kpi-icon"/></div>
        <div className="ft-kpi"><div className="ft-kpi-top-bar" style={{background:'#ef4444'}}/><div className="ft-kpi-label">Flagged alerts</div><div className="ft-kpi-value" style={{color:'var(--risk-high-text)'}}>{data.kpi.flagged}</div><div className="ft-kpi-sub">detected in your files</div><i className="ti ti-alert-triangle ft-kpi-icon"/></div>
        <div className="ft-kpi"><div className="ft-kpi-top-bar" style={{background:'#f59e0b'}}/><div className="ft-kpi-label">Flagged exposure</div><div className="ft-kpi-value" style={{color:'var(--kpi-exp)'}}>{data.kpi.exposure}</div><div className="ft-kpi-sub">total value flagged</div><i className="ti ti-currency-rupee ft-kpi-icon"/></div>
        <div className="ft-kpi"><div className="ft-kpi-top-bar" style={{background:'#ef4444'}}/><div className="ft-kpi-label">Case risk score</div><div className="ft-kpi-value" style={{color:'var(--risk-high-text)'}}>{data.kpi.risk}</div><div className="ft-kpi-sub">/ 100</div><i className="ti ti-shield-exclamation ft-kpi-icon"/></div>
      </div>

      <div className="ft-mid-grid">
        <div className="ft-card">
          <div className="ft-card-header"><span className="ft-card-title">Monthly transaction volume</span><span className="ft-card-meta">your files</span></div>
          <div className="ft-card-body">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data.monthly} barSize={16}>
                <CartesianGrid vertical={false} stroke={gr}/>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize:10,fill:ax,fontFamily:"'DM Mono',monospace"}}/>
                <YAxis axisLine={false} tickLine={false} width={28} tick={{fontSize:10,fill:ax,fontFamily:"'DM Mono',monospace"}}/>
                <Tooltip content={<Tooltip2/>}/>
                <Bar dataKey="total" name="Transactions" fill={isDark?'rgba(59,130,246,0.4)':'rgba(29,78,216,0.3)'} radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="ft-card">
          <div className="ft-card-header"><span className="ft-card-title">Fraud type breakdown</span><span className="ft-card-meta">{total} alerts in your files</span></div>
          <div className="ft-card-body">
            {total===0 ? (
              <div style={{textAlign:'center',padding:'24px 0',color:'var(--text-muted)',fontSize:12,fontFamily:"'DM Mono',monospace"}}>No fraud alerts detected in your files</div>
            ) : (
              <div style={{display:'flex',alignItems:'center',gap:16}}>
                <ResponsiveContainer width={120} height={120}>
                  <PieChart><Pie data={data.fraudTypes} dataKey="value" cx="50%" cy="50%" innerRadius={36} outerRadius={55} paddingAngle={2} strokeWidth={0}>
                    {data.fraudTypes.map((f,i)=><Cell key={i} fill={f.color}/>)}
                  </Pie></PieChart>
                </ResponsiveContainer>
                <div className="ft-legend" style={{flex:1}}>
                  {data.fraudTypes.map((f,i)=>(
                    <div key={i} className="ft-legend-row">
                      <div className="ft-legend-dot" style={{background:f.color}}/>
                      <span className="ft-legend-name">{f.name}</span>
                      <span className="ft-legend-pct">{Math.round(f.value/total*100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ft-card">
        <div className="ft-card-header"><span className="ft-card-title">Amount trend (₹ Lakhs)</span><span className="ft-card-meta">monthly</span></div>
        <div className="ft-card-body">
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={data.monthly}>
              <CartesianGrid vertical={false} stroke={gr}/>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize:10,fill:ax,fontFamily:"'DM Mono',monospace"}}/>
              <YAxis axisLine={false} tickLine={false} width={28} tick={{fontSize:10,fill:ax,fontFamily:"'DM Mono',monospace"}}/>
              <Tooltip content={<Tooltip2/>}/>
              <Line type="monotone" dataKey="amount" name="₹ Lakhs" stroke="#f59e0b" strokeWidth={2} dot={{fill:'#f59e0b',r:3}}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
