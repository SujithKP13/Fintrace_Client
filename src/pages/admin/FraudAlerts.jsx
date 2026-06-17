import { useState } from 'react'

const ALERTS = [
  {
    id: 'FA-001', acct: 'XXXX 4521', bank: 'SBI', branch: 'Ernakulam',
    amount: 845000, date: '2024-03-14', risk: 'HIGH', score: 91,
    fraudType: 'Crypto transfer',
    summary: 'Large outward NEFT to a wallet exchange platform within 6 hours of account reactivation.',
    details: [
      'Account dormant for 14 months before this transaction.',
      'Destination IFSC linked to known crypto exchange aggregator.',
      'Transaction split into 3 sub-transfers within same session.',
      'No prior history of amounts exceeding ₹50,000.',
    ],
    txnId: 'NEFT2024031400412',
    ifsc: 'SBIN0001234',
  },
  {
    id: 'FA-002', acct: 'XXXX 3301', bank: 'HDFC', branch: 'Kozhikode',
    amount: 590000, date: '2024-04-02', risk: 'HIGH', score: 87,
    fraudType: 'Layering pattern',
    summary: 'Rapid fund movement across 5 accounts in 48-hour window — classic layering behaviour.',
    details: [
      'Funds received in 4 separate credits, immediately transferred out.',
      'Transit time between inflow and outflow less than 90 minutes.',
      'Destination accounts all opened within same 30-day period.',
      'Pattern matches known money mule network structure.',
    ],
    txnId: 'RTGS2024040200887',
    ifsc: 'HDFC0002341',
  },
  {
    id: 'FA-003', acct: 'XXXX 8812', bank: 'Canara', branch: 'Thrissur',
    amount: 320000, date: '2024-02-19', risk: 'HIGH', score: 82,
    fraudType: 'Layering pattern',
    summary: 'Multiple small credits aggregated and transferred as a single lump sum — smurfing pattern.',
    details: [
      '18 individual credits between ₹10,000–₹25,000 in 72 hours.',
      'Single outward IMPS transfer immediately follows aggregation.',
      'KYC address does not match transaction origin district.',
      'Account used exclusively for this pattern — no utility payments.',
    ],
    txnId: 'IMPS2024021900563',
    ifsc: 'CNRB0003412',
  },
  {
    id: 'FA-004', acct: 'XXXX 7712', bank: 'Axis', branch: 'Thiruvananthapuram',
    amount: 180000, date: '2024-04-28', risk: 'MED', score: 67,
    fraudType: 'Dormant reactivation',
    summary: 'Account inactive for 9 months reactivated with an unusually high transaction as first activity.',
    details: [
      'Last activity recorded July 2023.',
      'Reactivated with a ₹1,80,000 debit as the first transaction.',
      'No KYC re-verification done at reactivation.',
      'Beneficiary account flagged in 2 prior unrelated cases.',
    ],
    txnId: 'UPI2024042800219',
    ifsc: 'UTIB0004512',
  },
  {
    id: 'FA-005', acct: 'XXXX 9045', bank: 'ICICI', branch: 'Kottayam',
    amount: 95000, date: '2024-05-07', risk: 'MED', score: 58,
    fraudType: 'UPI fraud',
    summary: 'Multiple rapid UPI transfers to unregistered merchant VPA flagged by RBI watchlist.',
    details: [
      'Destination VPA not registered as a verified merchant.',
      '7 UPI transfers in 4-minute window totalling ₹95,000.',
      'VPA appears on RBI preliminary watchlist (non-confirmed).',
      'Transaction device ID does not match account-linked device.',
    ],
    txnId: 'UPI2024050700774',
    ifsc: 'ICIC0005623',
  },
  {
    id: 'FA-006', acct: 'XXXX 2277', bank: 'Federal', branch: 'Palakkad',
    amount: 62000, date: '2024-06-11', risk: 'LOW', score: 41,
    fraudType: 'Fake merchant',
    summary: 'Payment to merchant GST number that does not correspond to any registered business.',
    details: [
      'GST number on invoice is invalid (failed GSTIN checksum).',
      'Merchant address is a residential property — no commercial registration.',
      'Invoice amount inconsistent with stated goods category.',
    ],
    txnId: 'NEFT2024061100338',
    ifsc: 'FDRL0006734',
  },
]

function ScoreBar({ score }) {
  const color = score >= 75 ? '#ef4444' : score >= 50 ? '#f59e0b' : '#10b981'
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
      <div style={{ flex:1, height:5, background:'var(--bar-track)', borderRadius:3, overflow:'hidden' }}>
        <div style={{ width:score+'%', height:'100%', background:color, borderRadius:3, transition:'width 0.8s ease' }} />
      </div>
      <span style={{ fontSize:12, fontFamily:"'DM Mono',monospace", color, minWidth:24 }}>{score}</span>
    </div>
  )
}

export default function FraudAlerts() {
  const [expanded, setExpanded] = useState(null)
  const [filter,   setFilter]   = useState('All')

  const filtered = filter === 'All' ? ALERTS : ALERTS.filter(a => a.risk === filter)
  const counts   = { HIGH: ALERTS.filter(a=>a.risk==='HIGH').length, MED: ALERTS.filter(a=>a.risk==='MED').length, LOW: ALERTS.filter(a=>a.risk==='LOW').length }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Fraud alerts</h1>
          <p className="page-sub">All flagged transactions — click any alert to expand full details</p>
        </div>
        <button className="btn-primary"><i className="ti ti-file-certificate" /> Generate report</button>
      </div>

      {/* Summary strip */}
      <div className="fa-summary-row">
        {[
          { label:'Total flagged', val: ALERTS.length,   color:'var(--accent-blue)' },
          { label:'High risk',     val: counts.HIGH,      color:'var(--risk-high-text)' },
          { label:'Medium risk',   val: counts.MED,       color:'var(--risk-med-text)' },
          { label:'Low risk',      val: counts.LOW,       color:'var(--risk-low-text)' },
          { label:'Total exposure',val: '₹21.0L',         color:'var(--text-primary)' },
        ].map((s,i) => (
          <div key={i} className="fa-summary-chip ft-card">
            <div style={{ fontSize:22, fontWeight:700, color:s.color }}>{s.val}</div>
            <div style={{ fontSize:10, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace", textTransform:'uppercase', letterSpacing:'0.8px', marginTop:2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="fa-tabs">
        {['All','HIGH','MED','LOW'].map(t => (
          <button key={t} className={`fa-tab${filter===t?' active':''}`} onClick={() => setFilter(t)}>
            {t === 'All' ? `All (${ALERTS.length})` : `${t} (${counts[t]??0})`}
          </button>
        ))}
      </div>

      {/* Alert cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {filtered.map(a => (
          <div key={a.id} className="fa-alert-card ft-card">
            <div className="fa-alert-header" onClick={() => setExpanded(expanded===a.id ? null : a.id)}>
              <div className="fa-alert-left">
                <span className={`ft-risk ft-risk-${a.risk.toLowerCase()}`}>{a.risk}</span>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontSize:13, fontWeight:600 }}>{a.id}</span>
                    <span className="ft-fraud-pill">{a.fraudType}</span>
                  </div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace", marginTop:2 }}>
                    {a.acct} · {a.bank} / {a.branch} · {a.date}
                  </div>
                </div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:24, marginLeft:'auto' }}>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:15, fontWeight:700 }}>₹{a.amount.toLocaleString('en-IN')}</div>
                  <div style={{ fontSize:10, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>Risk score</div>
                  <ScoreBar score={a.score} />
                </div>
                <i className={`ti ti-chevron-${expanded===a.id?'up':'down'}`} style={{ color:'var(--text-muted)', fontSize:16 }} />
              </div>
            </div>

            {expanded === a.id && (
              <div className="fa-alert-body">
                <div className="fa-alert-summary">{a.summary}</div>
                <div className="fa-detail-grid">
                  <div>
                    <div className="fa-detail-label">Evidence points</div>
                    <ul className="fa-evidence-list">
                      {a.details.map((d,i) => <li key={i}>{d}</li>)}
                    </ul>
                  </div>
                  <div className="fa-meta-box">
                    {[
                      ['Transaction ID', a.txnId],
                      ['Account',        a.acct],
                      ['Bank',           `${a.bank} / ${a.branch}`],
                      ['IFSC',           a.ifsc],
                      ['Fraud type',     a.fraudType],
                      ['Risk score',     a.score + ' / 100'],
                    ].map(([k,v]) => (
                      <div key={k} className="fa-meta-row">
                        <span className="fa-meta-key">{k}</span>
                        <span className="fa-meta-val">{v}</span>
                      </div>
                    ))}
                    <div style={{ marginTop:12, display:'flex', gap:8 }}>
                      <button className="btn-primary" style={{ fontSize:11, padding:'6px 12px' }}>
                        <i className="ti ti-file-certificate" /> Add to report
                      </button>
                      <button className="btn-ghost" style={{ fontSize:11, padding:'6px 12px' }}>
                        <i className="ti ti-flag" /> Escalate
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
