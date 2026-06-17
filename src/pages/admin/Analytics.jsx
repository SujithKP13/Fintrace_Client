import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import { useTheme } from '../../context/ThemeContext'

const monthlyTrend = [
  { month:'Jan', total:34, flagged:2, amount:12.4 },
  { month:'Feb', total:31, flagged:3, amount:9.8  },
  { month:'Mar', total:46, flagged:5, amount:18.6 },
  { month:'Apr', total:39, flagged:4, amount:15.2 },
  { month:'May', total:40, flagged:2, amount:11.1 },
  { month:'Jun', total:45, flagged:2, amount:13.7 },
]

const bankWise = [
  { bank:'SBI',     total:68, flagged:6, amount:24.2 },
  { bank:'HDFC',    total:54, flagged:4, amount:19.8 },
  { bank:'Canara',  total:41, flagged:3, amount:12.1 },
  { bank:'Axis',    total:38, flagged:2, amount:8.4  },
  { bank:'ICICI',   total:29, flagged:2, amount:6.7  },
  { bank:'Federal', total:17, flagged:1, amount:3.2  },
]

const riskOverTime = [
  { month:'Jan', score:48 },{ month:'Feb', score:54 },
  { month:'Mar', score:71 },{ month:'Apr', score:74 },
  { month:'May', score:69 },{ month:'Jun', score:74 },
]

const fraudDist = [
  { name:'Crypto transfer',      value:5, color:'#3b82f6' },
  { name:'Layering',             value:4, color:'#a855f7' },
  { name:'UPI fraud',            value:3, color:'#ef4444' },
  { name:'Dormant reactivation', value:3, color:'#f59e0b' },
  { name:'Fake merchant',        value:2, color:'#10b981' },
  { name:'Hawala',               value:1, color:'#64748b' },
]

const topAmounts = [
  { acct:'XXXX 4521', amount:8.45 },{ acct:'XXXX 3301', amount:5.90 },
  { acct:'XXXX 8812', amount:3.20 },{ acct:'XXXX 7712', amount:1.80 },
  { acct:'XXXX 9045', amount:0.95 },{ acct:'XXXX 2277', amount:0.62 },
]

function Tooltip2({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg-card)', border:'0.5px solid var(--border-card)', borderRadius:8, padding:'8px 12px', fontSize:11, fontFamily:"'DM Mono',monospace" }}>
      <div style={{ color:'var(--text-primary)', fontWeight:600, marginBottom:4 }}>{label}</div>
      {payload.map(p => <div key={p.dataKey} style={{ color:p.color||p.fill||'var(--accent-blue)', marginBottom:2 }}>{p.name}: {p.value}</div>)}
    </div>
  )
}

function ChartCard({ title, meta, children }) {
  return (
    <div className="ft-card">
      <div className="ft-card-header">
        <span className="ft-card-title">{title}</span>
        <span className="ft-card-meta">{meta}</span>
      </div>
      <div className="ft-card-body">{children}</div>
    </div>
  )
}

export default function Analytics() {
  const { isDark } = useTheme()
  const ax  = isDark ? 'rgba(255,255,255,0.3)' : '#94a3b8'
  const gr  = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
  const total = fraudDist.reduce((s,f)=>s+f.value,0)

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">Deep-dive charts and statistical breakdown of all transactions</p>
        </div>
        <button className="btn-primary"><i className="ti ti-table-export" /> Export data</button>
      </div>

      {/* Stat strip */}
      <div className="an-stat-row">
        {[
          { label:'Total volume', val:'₹80.4L', sub:'247 transactions'  },
          { label:'Flagged value', val:'₹21.0L', sub:'18 transactions', color:'var(--risk-high-text)' },
          { label:'Avg per txn', val:'₹3.25L', sub:'across all months' },
          { label:'Peak month', val:'March',   sub:'5 alerts, ₹18.6L'  },
          { label:'Risk trend', val:'↑ Rising', sub:'Score 48 → 74',    color:'var(--risk-high-text)' },
        ].map((s,i) => (
          <div key={i} className="ft-kpi" style={{ flex:1 }}>
            <div className="ft-kpi-label">{s.label}</div>
            <div className="ft-kpi-value" style={{ fontSize:20, color:s.color||'var(--text-primary)' }}>{s.val}</div>
            <div className="ft-kpi-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Row 1 */}
      <div className="ft-mid-grid">
        <ChartCard title="Transaction volume — monthly" meta="normal vs flagged">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyTrend} barSize={16}>
              <CartesianGrid vertical={false} stroke={gr} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <YAxis axisLine={false} tickLine={false} width={28} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <Tooltip content={<Tooltip2 />} />
              <Bar dataKey="total"   name="Total"   fill={isDark?'rgba(59,130,246,0.3)':'rgba(29,78,216,0.2)'} radius={[3,3,0,0]} />
              <Bar dataKey="flagged" name="Flagged" fill="#ef4444" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Case risk score trend" meta="Jan–Jun 2024">
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={riskOverTime}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={gr} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <YAxis domain={[0,100]} axisLine={false} tickLine={false} width={28} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <Tooltip content={<Tooltip2 />} />
              <Area type="monotone" dataKey="score" name="Risk score" stroke="#ef4444" strokeWidth={2} fill="url(#riskGrad)" dot={{ fill:'#ef4444', r:3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2 */}
      <div className="ft-mid-grid">
        <ChartCard title="Bank-wise flagged transactions" meta="count of alerts">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bankWise} layout="vertical" barSize={12}>
              <CartesianGrid horizontal={false} stroke={gr} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <YAxis type="category" dataKey="bank" axisLine={false} tickLine={false} width={54} tick={{ fontSize:11, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <Tooltip content={<Tooltip2 />} />
              <Bar dataKey="flagged" name="Flagged" fill="#a855f7" radius={[0,3,3,0]} />
              <Bar dataKey="total"   name="Total"   fill={isDark?'rgba(59,130,246,0.2)':'rgba(29,78,216,0.15)'} radius={[0,3,3,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fraud type distribution" meta={`${total} alerts total`}>
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <ResponsiveContainer width={130} height={130}>
              <PieChart>
                <Pie data={fraudDist} dataKey="value" cx="50%" cy="50%" innerRadius={36} outerRadius={55} paddingAngle={2} strokeWidth={0}>
                  {fraudDist.map((f,i) => <Cell key={i} fill={f.color} />)}
                </Pie>
                <Tooltip formatter={(v,n) => [`${v} txns`,n]} contentStyle={{ background:'var(--bg-card)', border:'0.5px solid var(--border-card)', borderRadius:8, fontSize:11, fontFamily:"'DM Mono',monospace" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="ft-legend" style={{ flex:1 }}>
              {fraudDist.map((f,i) => (
                <div key={i} className="ft-legend-row">
                  <div className="ft-legend-dot" style={{ background:f.color }} />
                  <span className="ft-legend-name" style={{ fontSize:11 }}>{f.name}</span>
                  <span className="ft-legend-pct">{Math.round(f.value/total*100)}%</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Row 3 */}
      <div className="ft-mid-grid">
        <ChartCard title="Monthly flagged amount (₹ Lakhs)" meta="financial exposure">
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid vertical={false} stroke={gr} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <YAxis axisLine={false} tickLine={false} width={28} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <Tooltip content={<Tooltip2 />} />
              <Line type="monotone" dataKey="amount" name="₹ Lakhs" stroke="#f59e0b" strokeWidth={2} dot={{ fill:'#f59e0b', r:3 }} activeDot={{ r:5 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top flagged accounts — amount (₹L)" meta="highest exposure">
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={topAmounts} layout="vertical" barSize={10}>
              <CartesianGrid horizontal={false} stroke={gr} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:ax, fontFamily:"'DM Mono',monospace" }} />
              <YAxis type="category" dataKey="acct" axisLine={false} tickLine={false} width={68} tick={{ fontSize:10, fill:'var(--accent-blue)', fontFamily:"'DM Mono',monospace" }} />
              <Tooltip content={<Tooltip2 />} />
              <Bar dataKey="amount" name="₹ Lakhs" fill="#3b82f6" radius={[0,3,3,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
