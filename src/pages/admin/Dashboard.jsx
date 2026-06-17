import { useEffect, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts'
import { useTheme } from '../../context/ThemeContext'

/* ── Static data ── */
const monthlyData = [
  { month: 'Jan', normal: 32, flagged: 2 },
  { month: 'Feb', normal: 28, flagged: 3 },
  { month: 'Mar', normal: 41, flagged: 5 },
  { month: 'Apr', normal: 35, flagged: 4 },
  { month: 'May', normal: 38, flagged: 2 },
  { month: 'Jun', normal: 43, flagged: 2 },
]

const fraudTypes = [
  { name: 'Crypto transfer',       value: 5,  color: '#3b82f6' },
  { name: 'Layering pattern',      value: 4,  color: '#a855f7' },
  { name: 'UPI fraud',             value: 3,  color: '#ef4444' },
  { name: 'Dormant reactivation',  value: 3,  color: '#f59e0b' },
  { name: 'Fake merchant',         value: 2,  color: '#10b981' },
  { name: 'Hawala',                value: 1,  color: '#64748b' },
]

const transactions = [
  { acct: 'XXXX 4521', bank: 'SBI / Ernakulam',            amount: '8,45,000', date: '14 Mar 2024', type: 'Crypto transfer',       risk: 'HIGH' },
  { acct: 'XXXX 3301', bank: 'HDFC / Kozhikode',           amount: '5,90,000', date: '02 Apr 2024', type: 'Layering pattern',       risk: 'HIGH' },
  { acct: 'XXXX 8812', bank: 'Canara / Thrissur',          amount: '3,20,000', date: '19 Feb 2024', type: 'Layering pattern',       risk: 'HIGH' },
  { acct: 'XXXX 7712', bank: 'Axis / Thiruvananthapuram',  amount: '1,80,000', date: '28 Apr 2024', type: 'Dormant reactivation',   risk: 'MED'  },
  { acct: 'XXXX 9045', bank: 'ICICI / Kottayam',           amount: '95,000',   date: '07 May 2024', type: 'UPI fraud',              risk: 'MED'  },
  { acct: 'XXXX 2277', bank: 'Federal / Palakkad',         amount: '62,000',   date: '11 Jun 2024', type: 'Fake merchant',          risk: 'LOW'  },
]

const scoreBreakdown = [
  { label: 'Transaction velocity', val: 82 },
  { label: 'Amount anomaly',       val: 78 },
  { label: 'Pattern match',        val: 71 },
  { label: 'Account dormancy',     val: 65 },
]

/* ── Sub-components ── */
function KpiCard({ accent, label, value, sub, icon, valueColor }) {
  return (
    <div className="ft-kpi">
      <div className="ft-kpi-top-bar" style={{ background: accent }} />
      <div className="ft-kpi-label">{label}</div>
      <div className="ft-kpi-value" style={valueColor ? { color: valueColor } : {}}>
        {value}
      </div>
      <div className="ft-kpi-sub">{sub}</div>
      <i className={`ti ${icon} ft-kpi-icon`} aria-hidden="true" />
    </div>
  )
}

function RiskBadge({ level }) {
  const cls = level === 'HIGH' ? 'ft-risk-high' : level === 'MED' ? 'ft-risk-med' : 'ft-risk-low'
  return <span className={`ft-risk ${cls}`}>{level}</span>
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '0.5px solid var(--border-card)',
      borderRadius: 8, padding: '8px 12px', fontSize: 12,
      fontFamily: "'DM Mono',monospace",
    }}>
      <div style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: 4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.fill, marginBottom: 2 }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  )
}

/* ── Risk donut drawn on canvas (no dependency) ── */
function RiskRing({ score }) {
  const canvasRef = useRef(null)
  const { isDark } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const w = canvas.width, h = canvas.height
    const cx = w / 2, cy = h / 2 + 10
    const r = 46, lw = 10
    ctx.clearRect(0, 0, w, h)

    // Track
    ctx.beginPath()
    ctx.arc(cx, cy, r, Math.PI, 0)
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'
    ctx.lineWidth = lw
    ctx.lineCap = 'round'
    ctx.stroke()

    // Fill
    const pct = score / 100
    ctx.beginPath()
    ctx.arc(cx, cy, r, Math.PI, Math.PI + pct * Math.PI)
    ctx.strokeStyle = score >= 70 ? '#ef4444' : score >= 40 ? '#f59e0b' : '#10b981'
    ctx.lineWidth = lw
    ctx.lineCap = 'round'
    ctx.stroke()
  }, [score, isDark])

  return <canvas ref={canvasRef} width={130} height={90} />
}

/* ── Main Dashboard ── */
export default function Dashboard() {
  const { isDark } = useTheme()

  const axisColor   = isDark ? 'rgba(255,255,255,0.3)' : '#94a3b8'
  const gridColor   = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
  const totalFraud  = fraudTypes.reduce((s, f) => s + f.value, 0)

  return (
    <div className="ft-content">

      {/* KPI row */}
      <div className="ft-kpi-grid">
        <KpiCard accent="#3b82f6"  label="Total transactions" value="247"   sub="across 6 months"   icon="ti-arrows-exchange"    />
        <KpiCard accent="#ef4444"  label="Flagged alerts"     value="18"    sub="7.3% of total"     icon="ti-alert-triangle"    valueColor="var(--risk-high-text)" />
        <KpiCard accent="#a855f7"  label="Fraud types"        value="6"     sub="patterns detected" icon="ti-bug"               valueColor="var(--kpi-types)" />
        <KpiCard accent="#f59e0b"  label="Total exposure"     value="₹2.4Cr" sub="in flagged txns"  icon="ti-currency-rupee"    valueColor="var(--kpi-exp)" />
      </div>

      {/* Charts row */}
      <div className="ft-mid-grid">

        {/* Bar chart */}
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Transaction volume — monthly</span>
            <span className="ft-card-meta">Jan–Jun 2024</span>
          </div>
          <div className="ft-card-body">
            <div className="ft-trend-wrap">
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={monthlyData} barSize={14} barGap={3}>
                  <CartesianGrid vertical={false} stroke={gridColor} />
                  <XAxis
                    dataKey="month" axisLine={false} tickLine={false}
                    tick={{ fontSize: 10, fill: axisColor, fontFamily: "'DM Mono',monospace" }}
                  />
                  <YAxis
                    axisLine={false} tickLine={false} width={28}
                    tick={{ fontSize: 10, fill: axisColor, fontFamily: "'DM Mono',monospace" }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="normal"  name="Normal"  fill={isDark ? 'rgba(59,130,246,0.3)' : 'rgba(29,78,216,0.2)'} radius={[3,3,0,0]} />
                  <Bar dataKey="flagged" name="Flagged" fill="#ef4444"  radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display:'flex', gap:16, marginTop:6 }}>
              <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>
                <div style={{ width:8, height:8, borderRadius:2, background: isDark ? 'rgba(59,130,246,0.5)' : 'rgba(29,78,216,0.4)' }} />
                Normal
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>
                <div style={{ width:8, height:8, borderRadius:2, background:'#ef4444' }} />
                Flagged
              </div>
            </div>
          </div>
        </div>

        {/* Donut chart */}
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Fraud type distribution</span>
            <span className="ft-card-meta">{totalFraud} flagged</span>
          </div>
          <div className="ft-card-body">
            <div className="ft-donut-wrap">
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie
                    data={fraudTypes} dataKey="value"
                    cx="50%" cy="50%"
                    innerRadius={36} outerRadius={54}
                    paddingAngle={2} strokeWidth={0}
                  >
                    {fraudTypes.map((f, i) => <Cell key={i} fill={f.color} />)}
                  </Pie>
                  <Tooltip
                    formatter={(v, n) => [`${v} txns`, n]}
                    contentStyle={{
                      background: 'var(--bg-card)', border: '0.5px solid var(--border-card)',
                      borderRadius: 8, fontSize: 11, fontFamily: "'DM Mono',monospace",
                      color: 'var(--text-primary)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="ft-legend">
                {fraudTypes.map((f, i) => (
                  <div key={i} className="ft-legend-row">
                    <div className="ft-legend-dot" style={{ background: f.color }} />
                    <span className="ft-legend-name">{f.name}</span>
                    <span className="ft-legend-pct">{Math.round(f.value / totalFraud * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Flagged transactions table */}
      <div className="ft-card">
        <div className="ft-card-header">
          <span className="ft-card-title">Top flagged transactions</span>
          <span className="ft-card-meta">sorted by amount</span>
        </div>
        <div className="ft-card-body" style={{ padding: 0 }}>
          <div className="ft-table-scroll">
            <table className="ft-table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Bank / branch</th>
                  <th>Amount (₹)</th>
                  <th>Date</th>
                  <th>Fraud type</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t, i) => (
                  <tr key={i}>
                    <td className="ft-acct">{t.acct}</td>
                    <td>{t.bank}</td>
                    <td className="ft-amount">{t.amount}</td>
                    <td>{t.date}</td>
                    <td><span className="ft-fraud-pill">{t.type}</span></td>
                    <td><RiskBadge level={t.risk} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="ft-bottom-grid">

        {/* Fraud bar breakdown */}
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Fraud type breakdown</span>
            <span className="ft-card-meta">by transaction count</span>
          </div>
          <div className="ft-card-body">
            {fraudTypes.map((f, i) => (
              <div key={i} className="ft-bar-row">
                <span className="ft-bar-label">{f.name.split(' ')[0]}</span>
                <div className="ft-bar-track">
                  <div
                    className="ft-bar-fill"
                    style={{ width: `${(f.value / 5) * 100}%`, background: f.color }}
                  />
                </div>
                <span className="ft-bar-count">{f.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Risk score */}
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Case risk score</span>
            <span className="ft-card-meta">overall</span>
          </div>
          <div className="ft-card-body">
            <div className="ft-score-wrap">
              <RiskRing score={74} />
              <div>
                <div className="ft-score-number" style={{ color: '#ef4444' }}>74</div>
                <div className="ft-score-sub">/ 100 — HIGH RISK</div>
              </div>
              <div className="ft-score-breakdown">
                {scoreBreakdown.map((s, i) => (
                  <div key={i} className="ft-score-row">
                    <span className="ft-score-row-label">{s.label}</span>
                    <span className="ft-score-row-val">{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
