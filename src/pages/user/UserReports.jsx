import { useState, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { analyseStatement, getRiskColor, getRiskLevel } from '../../engine/fraudEngine'

// Per-user transaction data (in production this comes from backend filtered by userId)
const USER_TRANSACTIONS = {
  u002: [
    { id:'p01', account:'XXXX 4521', senderAccount:'YYYY 1100', bank:'SBI',    branch:'Ernakulam',  ifsc:'SBIN0001234', type:'Credit', amount:498000, datetime:'2024-03-14T01:10:00', narration:'UPI/BINANCE P2P PAYMENT', txnType:'UPI'  },
    { id:'p02', account:'XXXX 4521', senderAccount:'ZZZZ 2200', bank:'SBI',    branch:'Ernakulam',  ifsc:'SBIN0001234', type:'Debit',  amount:497500, datetime:'2024-03-14T01:14:00', narration:'NEFT TRANSFER OUT',        txnType:'NEFT' },
    { id:'p03', account:'XXXX 3301', senderAccount:'AA01',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:49000,  datetime:'2024-04-02T10:00:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
    { id:'p04', account:'XXXX 3301', senderAccount:'AA02',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:48500,  datetime:'2024-04-02T11:30:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
    { id:'p05', account:'XXXX 3301', senderAccount:'AA03',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:49200,  datetime:'2024-04-02T13:00:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
    { id:'p06', account:'XXXX 3301', senderAccount:'AA04',      bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Credit', amount:49700,  datetime:'2024-04-02T14:30:00', narration:'IMPS TRANSFER',             txnType:'IMPS' },
    { id:'p07', account:'XXXX 3301', senderAccount:null,        bank:'HDFC',   branch:'Kozhikode',  ifsc:'HDFC0002341', type:'Debit',  amount:195000, datetime:'2024-04-02T16:00:00', narration:'NEFT OUT',                  txnType:'NEFT' },
    { id:'p08', account:'XXXX 2277', senderAccount:'EE01',      bank:'Federal',branch:'Palakkad',   ifsc:'FDRL0006734', type:'Credit', amount:15000,  datetime:'2024-06-11T10:30:00', narration:'SALARY CREDIT',             txnType:'NEFT' },
  ],
  u003: [
    { id:'q01', account:'XXXX 9045', senderAccount:'BB01',      bank:'ICICI',  branch:'Kottayam',   ifsc:'ICIC0005623', type:'Credit', amount:5000,   datetime:'2024-05-07T10:01:00', narration:'UPI COLLECT REQUEST',       txnType:'UPI'  },
    { id:'q02', account:'XXXX 9045', senderAccount:'BB02',      bank:'ICICI',  branch:'Kottayam',   ifsc:'ICIC0005623', type:'Credit', amount:5000,   datetime:'2024-05-07T10:03:00', narration:'PHONEPE TRANSFER',          txnType:'UPI'  },
    { id:'q03', account:'XXXX 9045', senderAccount:null,        bank:'ICICI',  branch:'Kottayam',   ifsc:'ICIC0005623', type:'Debit',  amount:9500,   datetime:'2024-05-07T10:07:00', narration:'UPI OUT',                   txnType:'UPI'  },
    { id:'q04', account:'XXXX 7712', senderAccount:'DD01',      bank:'Axis',   branch:'Trivandrum', ifsc:'UTIB0004512', type:'Debit',  amount:80000,  datetime:'2024-04-28T14:00:00', narration:'NEFT TRANSFER',             txnType:'NEFT' },
    { id:'q05', account:'XXXX 7712', senderAccount:'DD02',      bank:'Axis',   branch:'Trivandrum', ifsc:'UTIB0004512', type:'Debit',  amount:75000,  datetime:'2024-04-28T14:01:30', narration:'NEFT TRANSFER',             txnType:'NEFT' },
  ],
}

function RiskBadge({ level }) {
  const cls = level === 'HIGH' ? 'ft-risk-high' : level === 'MED' ? 'ft-risk-med' : 'ft-risk-low'
  return <span className={`ft-risk ${cls}`}>{level}</span>
}

function ScoreRing({ score }) {
  const color = getRiskColor(getRiskLevel(score))
  const r = 42, lw = 8
  const cx = 54, cy = 54
  const arc = (pct) => {
    const angle = Math.PI + pct * Math.PI
    const x = cx + r * Math.cos(angle)
    const y = cy + r * Math.sin(angle)
    return `M ${cx - r} ${cy} A ${r} ${r} 0 ${pct > 0.5 ? 1 : 0} 1 ${x} ${y}`
  }
  return (
    <svg width={108} height={70} style={{ display:'block' }}>
      <path d={arc(1)} fill="none" stroke="var(--bar-track)" strokeWidth={lw} strokeLinecap="round"/>
      <path d={arc(score/100)} fill="none" stroke={color} strokeWidth={lw} strokeLinecap="round"/>
      <text x={cx} y={cy-4} textAnchor="middle" style={{ fontSize:20, fontWeight:700, fill:color, fontFamily:"'Syne',sans-serif" }}>{score}</text>
      <text x={cx} y={cx+4} textAnchor="middle" style={{ fontSize:9, fill:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>/ 100</text>
    </svg>
  )
}

export default function UserReports() {
  const { user }      = useAuth()
  const myTxns        = USER_TRANSACTIONS[user.id] || []
  const [generating,  setGenerating]  = useState(false)
  const [reportReady, setReportReady] = useState(false)
  const [expanded,    setExpanded]    = useState(null)

  const result = useMemo(() => analyseStatement(myTxns), [myTxns])
  const { transactions, flagged, totalScore, riskLevel, summary } = result

  const fmt = n => '₹' + n.toLocaleString('en-IN')

  const handleGenerate = () => {
    setGenerating(true); setReportReady(false)
    setTimeout(() => { setGenerating(false); setReportReady(true) }, 2000)
  }

  if (myTxns.length === 0) return (
    <div className="page-wrap">
      <div className="page-header"><div><h1 className="page-title">My reports</h1><p className="page-sub">Fraud analysis report for your uploaded statements</p></div></div>
      <div className="ft-card"><div className="ft-card-body" style={{ textAlign:'center', padding:48, color:'var(--text-muted)' }}>
        <i className="ti ti-upload" style={{ fontSize:36, display:'block', marginBottom:12 }}/>
        <div style={{ fontSize:14, fontWeight:600, marginBottom:6 }}>No statements uploaded yet</div>
        <div style={{ fontSize:12 }}>Upload a bank statement to generate your fraud analysis report.</div>
      </div></div>
    </div>
  )

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">My reports</h1>
          <p className="page-sub">Fraud analysis of your uploaded statements — private to you</p>
        </div>
        <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
          {generating
            ? <><span className="spin">◌</span> Generating…</>
            : <><i className="ti ti-file-certificate"/> Generate PDF report</>}
        </button>
      </div>

      {reportReady && (
        <div className="cr-success">
          <i className="ti ti-circle-check" style={{ fontSize:18, color:'var(--risk-low-text)' }}/>
          <div>
            <div style={{ fontSize:13, fontWeight:600 }}>Report ready</div>
            <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>
              {user.name} · {new Date().toLocaleDateString('en-IN')} · {summary.total} transactions · {summary.flaggedCount} flagged
            </div>
          </div>
          <button className="btn-primary" style={{ marginLeft:'auto', fontSize:11, padding:'6px 14px' }}>
            <i className="ti ti-download"/> Download PDF
          </button>
        </div>
      )}

      {/* Case risk summary banner */}
      <div className="ft-card" style={{ borderLeft: `3px solid ${getRiskColor(riskLevel)}` }}>
        <div className="ft-card-body">
          <div style={{ display:'flex', alignItems:'center', gap:24, flexWrap:'wrap' }}>
            <div style={{ textAlign:'center' }}>
              <ScoreRing score={totalScore} />
              <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace", marginTop:4, textTransform:'uppercase', letterSpacing:'0.8px' }}>
                {riskLevel} RISK
              </div>
            </div>
            <div style={{ flex:1, display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
              {[
                { label:'Total transactions', val: summary.total,                         color: 'var(--text-primary)'     },
                { label:'Flagged',            val: summary.flaggedCount,                  color: 'var(--risk-high-text)'   },
                { label:'Clean',              val: summary.total - summary.flaggedCount,  color: 'var(--risk-low-text)'    },
                { label:'High risk',          val: summary.highRiskCount,                 color: 'var(--risk-high-text)'   },
                { label:'Medium risk',        val: summary.medRiskCount,                  color: 'var(--risk-med-text)'    },
                { label:'Exposure',           val: fmt(summary.totalExposure),            color: 'var(--kpi-exp)'          },
              ].map((k, i) => (
                <div key={i}>
                  <div style={{ fontSize:20, fontWeight:700, color:k.color }}>{k.val}</div>
                  <div style={{ fontSize:10, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace", textTransform:'uppercase', letterSpacing:'0.8px', marginTop:2 }}>{k.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Flagged transactions — expandable */}
      {flagged.length > 0 && (
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Flagged transactions in your statement</span>
            <span className="ft-card-meta">{flagged.length} alerts</span>
          </div>
          <div style={{ padding:0 }}>
            {flagged.map(txn => (
              <div key={txn.id}>
                <div
                  className="fa-alert-header"
                  style={{ cursor:'pointer' }}
                  onClick={() => setExpanded(expanded === txn.id ? null : txn.id)}
                >
                  <div className="fa-alert-left">
                    <RiskBadge level={txn.riskLevel} />
                    <div>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ fontSize:13, fontWeight:600 }}>{txn.account}</span>
                        <span className="ft-fraud-pill">{txn.fraudType}</span>
                      </div>
                      <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace", marginTop:2 }}>
                        {txn.bank} / {txn.branch} · {new Date(txn.datetime).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:20, marginLeft:'auto' }}>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:14, fontWeight:700, color: txn.type==='Debit' ? 'var(--risk-high-text)' : 'var(--risk-low-text)' }}>
                        {txn.type === 'Debit' ? '−' : '+'}{fmt(txn.amount)}
                      </div>
                      <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>
                        Score: <span style={{ color: getRiskColor(txn.riskLevel), fontWeight:700 }}>{txn.score}</span> / 100
                      </div>
                    </div>
                    <i className={`ti ti-chevron-${expanded===txn.id?'up':'down'}`} style={{ color:'var(--text-muted)', fontSize:16 }} />
                  </div>
                </div>

                {expanded === txn.id && (
                  <div className="fa-alert-body">
                    <div style={{ fontSize:12, color:'var(--text-secondary)', marginBottom:12, lineHeight:1.6 }}>
                      This transaction was flagged because it matches <strong>{txn.matchedRules.length}</strong> fraud indicator{txn.matchedRules.length > 1 ? 's' : ''}.
                    </div>
                    <div className="fa-detail-grid">
                      <div>
                        <div className="fa-detail-label">Why this was flagged</div>
                        {txn.matchedRules.map((r, i) => (
                          <div key={i} style={{ marginBottom:10 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                              <span style={{ fontSize:11, fontWeight:700, color:'var(--accent-blue)', fontFamily:"'DM Mono',monospace" }}>{r.rule}</span>
                              <span style={{ fontSize:10, background:'var(--accent-blue-muted)', color:'var(--accent-blue)', padding:'1px 6px', borderRadius:4, fontFamily:"'DM Mono',monospace" }}>+{r.score} pts</span>
                            </div>
                            <ul className="fa-evidence-list">
                              {r.reasons.map((reason, j) => <li key={j}>{reason}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="fa-meta-box">
                        {[
                          ['Narration',    txn.narration],
                          ['Type',         txn.type],
                          ['Mode',         txn.txnType],
                          ['IFSC',         txn.ifsc],
                          ['Risk score',   `${txn.score} / 100`],
                          ['Risk level',   txn.riskLevel],
                        ].map(([k, v]) => (
                          <div key={k} className="fa-meta-row">
                            <span className="fa-meta-key">{k}</span>
                            <span className="fa-meta-val">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clean transactions */}
      <div className="ft-card">
        <div className="ft-card-header">
          <span className="ft-card-title">All transactions</span>
          <span className="ft-card-meta">{transactions.length} total</span>
        </div>
        <div className="ft-table-scroll">
          <table className="ft-table">
            <thead>
              <tr><th>Account</th><th>Bank</th><th>Type</th><th>Amount</th><th>Narration</th><th>Date</th><th>Score</th><th>Status</th></tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id}>
                  <td className="ft-acct">{t.account}</td>
                  <td>{t.bank}</td>
                  <td><span className={`type-tag type-${t.type.toLowerCase()}`}>{t.type}</span></td>
                  <td className="ft-amount">{fmt(t.amount)}</td>
                  <td style={{ fontSize:11, maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.narration}</td>
                  <td style={{ fontFamily:"'DM Mono',monospace", fontSize:11 }}>{new Date(t.datetime).toLocaleDateString('en-IN')}</td>
                  <td style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color: getRiskColor(t.riskLevel) }}>{t.score}</td>
                  <td>{t.flagged ? <RiskBadge level={t.riskLevel}/> : <span className="ft-risk ft-risk-low">CLEAN</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Privacy note */}
      <div className="user-privacy-note ft-card">
        <i className="ti ti-lock" style={{ fontSize:18, color:'var(--accent-blue)', flexShrink:0 }}/>
        <div>
          <div style={{ fontSize:13, fontWeight:600, marginBottom:3 }}>This report is private to you</div>
          <div style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.6 }}>
            This analysis is generated from your uploaded statements only. Admins cannot see the contents of your report. The generated PDF is for your personal investigation use only.
          </div>
        </div>
      </div>
    </div>
  )
}
