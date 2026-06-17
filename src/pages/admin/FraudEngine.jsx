import { useState, useMemo } from 'react'
import { analyseStatement, DEMO_TRANSACTIONS, getRiskColor } from '../../engine/fraudEngine'

const SCORE_WEIGHTS = [
  { indicator: 'Crypto keyword',         score: 50, color: '#3b82f6' },
  { indicator: 'Layering pattern',        score: 60, color: '#a855f7' },
  { indicator: 'Mule account',            score: 40, color: '#ef4444' },
  { indicator: 'Smurfing',               score: 30, color: '#f59e0b' },
  { indicator: 'UPI fraud',              score: 20, color: '#06b6d4' },
  { indicator: 'Odd-hour transaction',    score: 15, color: '#64748b' },
  { indicator: 'Rapid transfers',         score: 20, color: '#10b981' },
  { indicator: 'Many unique senders',     score: 25, color: '#e879f9' },
]

function RiskBadge({ level }) {
  const cls = level === 'HIGH' ? 'ft-risk-high' : level === 'MED' ? 'ft-risk-med' : 'ft-risk-low'
  return <span className={`ft-risk ${cls}`}>{level}</span>
}

function ScoreBar({ score, max = 100 }) {
  const color = getRiskColor(score <= 30 ? 'LOW' : score <= 70 ? 'MED' : 'HIGH')
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 5, background: 'var(--bar-track)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${(score / max) * 100}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.8s ease' }} />
      </div>
      <span style={{ fontSize: 11, fontFamily: "'DM Mono',monospace", color, minWidth: 28, textAlign: 'right' }}>{score}</span>
    </div>
  )
}

export default function FraudEngine() {
  const [expanded, setExpanded] = useState(null)
  const [filter,   setFilter]   = useState('All')

  const result = useMemo(() => analyseStatement(DEMO_TRANSACTIONS), [])
  const { transactions, flagged, totalScore, riskLevel, summary, indicatorTotals } = result

  const displayed = filter === 'All'     ? transactions
    : filter === 'Flagged'               ? flagged
    : transactions.filter(t => t.riskLevel === filter)

  const fmt = n => '₹' + n.toLocaleString('en-IN')

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Fraud detection engine</h1>
          <p className="page-sub">Rule-based analysis engine — 8 fraud indicators · live scoring</p>
        </div>
        <button className="btn-primary"><i className="ti ti-file-certificate" /> Generate report</button>
      </div>

      {/* Case risk summary */}
      <div className="fe-case-banner ft-card" style={{ borderLeft: `3px solid ${getRiskColor(riskLevel)}` }}>
        <div className="fe-banner-left">
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-muted)', fontFamily: "'DM Mono',monospace", marginBottom: 4 }}>Case risk score</div>
          <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1, color: getRiskColor(riskLevel) }}>{totalScore}</div>
          <div style={{ fontSize: 12, fontFamily: "'DM Mono',monospace", color: 'var(--text-muted)', marginTop: 4 }}>/ 100 — {riskLevel} RISK</div>
        </div>
        <div className="fe-banner-divider" />
        <div className="fe-banner-kpis">
          {[
            { label: 'Total transactions', val: summary.total          },
            { label: 'Flagged',            val: summary.flaggedCount,  color: 'var(--risk-high-text)' },
            { label: 'High risk',          val: summary.highRiskCount, color: 'var(--risk-high-text)' },
            { label: 'Medium risk',        val: summary.medRiskCount,  color: 'var(--risk-med-text)'  },
            { label: 'Low risk',           val: summary.lowRiskCount,  color: 'var(--risk-low-text)'  },
            { label: 'Exposure',           val: fmt(summary.totalExposure) },
          ].map((k, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: k.color || 'var(--text-primary)' }}>{k.val}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: "'DM Mono',monospace", textTransform: 'uppercase', letterSpacing: '0.8px', marginTop: 2 }}>{k.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Score indicator table + risk bands side by side */}
      <div className="ft-mid-grid">
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Score indicators — Step 3</span>
            <span className="ft-card-meta">from your spec</span>
          </div>
          <div className="ft-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {SCORE_WEIGHTS.map((w, i) => {
              const triggered = indicatorTotals[w.indicator] > 0
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: triggered ? w.color : 'var(--bar-track)', flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 12, color: triggered ? 'var(--text-primary)' : 'var(--text-muted)' }}>{w.indicator}</div>
                  <div style={{ width: 120 }}>
                    <div style={{ height: 5, background: 'var(--bar-track)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: triggered ? '100%' : '0%', height: '100%', background: w.color, borderRadius: 3, transition: 'width 1s ease' }} />
                    </div>
                  </div>
                  <div style={{ fontSize: 11, fontFamily: "'DM Mono',monospace", color: triggered ? w.color : 'var(--text-muted)', width: 36, textAlign: 'right' }}>
                    {triggered ? `+${w.score}` : `+${w.score}`}
                  </div>
                  {triggered
                    ? <i className="ti ti-check" style={{ color: '#10b981', fontSize: 13 }} />
                    : <i className="ti ti-minus" style={{ color: 'var(--bar-track)', fontSize: 13 }} />}
                </div>
              )
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Risk bands */}
          <div className="ft-card">
            <div className="ft-card-header"><span className="ft-card-title">Risk score bands</span></div>
            <div className="ft-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { range: '0 – 30',   level: 'LOW RISK',    color: '#10b981', bg: 'rgba(16,185,129,0.08)',  bdr: 'rgba(16,185,129,0.2)'  },
                { range: '31 – 70',  level: 'MEDIUM RISK', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', bdr: 'rgba(245,158,11,0.2)'  },
                { range: '71 – 100+',level: 'HIGH RISK',   color: '#ef4444', bg: 'rgba(239,68,68,0.08)',  bdr: 'rgba(239,68,68,0.2)'   },
              ].map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: b.bg, border: `0.5px solid ${b.bdr}`, borderRadius: 8, padding: '10px 14px' }}>
                  <div style={{ fontSize: 13, fontFamily: "'DM Mono',monospace", fontWeight: 700, color: b.color, width: 80 }}>{b.range}</div>
                  <i className="ti ti-arrow-right" style={{ color: b.color, fontSize: 13 }} />
                  <div style={{ fontSize: 12, fontWeight: 700, color: b.color }}>{b.level}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Fraud types detected */}
          <div className="ft-card">
            <div className="ft-card-header"><span className="ft-card-title">Fraud types detected</span></div>
            <div className="ft-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {summary.fraudTypes.map((ft, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <i className="ti ti-alert-triangle" style={{ color: '#ef4444', fontSize: 13 }} />
                  <span className="ft-fraud-pill">{ft}</span>
                </div>
              ))}
              {summary.fraudTypes.length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No fraud detected</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="fa-tabs">
        {['All', 'Flagged', 'HIGH', 'MED', 'LOW'].map(f => (
          <button key={f} className={`fa-tab${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'All' ? `All (${transactions.length})` :
             f === 'Flagged' ? `Flagged (${flagged.length})` :
             `${f} (${transactions.filter(t => t.riskLevel === f && t.flagged).length})`}
          </button>
        ))}
      </div>

      {/* Transaction cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {displayed.map(txn => (
          <div key={txn.id} className="ft-card">
            <div
              className="fa-alert-header"
              onClick={() => setExpanded(expanded === txn.id ? null : txn.id)}
              style={{ cursor: txn.flagged ? 'pointer' : 'default' }}
            >
              <div className="fa-alert-left">
                {txn.flagged
                  ? <RiskBadge level={txn.riskLevel} />
                  : <span className="ft-risk ft-risk-low">CLEAN</span>}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{txn.account}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'DM Mono',monospace" }}>{txn.bank} / {txn.branch}</span>
                    {txn.fraudType && <span className="ft-fraud-pill">{txn.fraudType}</span>}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'DM Mono',monospace", marginTop: 2 }}>
                    {txn.txnType} · {new Date(txn.datetime).toLocaleString('en-IN')} · {txn.narration}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginLeft: 'auto' }}>
                <div style={{ textAlign: 'right', minWidth: 130 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: txn.type === 'Debit' ? 'var(--risk-high-text)' : 'var(--risk-low-text)' }}>
                    {txn.type === 'Debit' ? '−' : '+'}{fmt(txn.amount)}
                  </div>
                  <ScoreBar score={txn.score} />
                </div>
                {txn.flagged && <i className={`ti ti-chevron-${expanded === txn.id ? 'up' : 'down'}`} style={{ color: 'var(--text-muted)', fontSize: 16 }} />}
              </div>
            </div>

            {expanded === txn.id && txn.flagged && (
              <div className="fa-alert-body">
                <div className="fa-detail-grid">
                  <div>
                    <div className="fa-detail-label">Triggered rules &amp; evidence</div>
                    {txn.matchedRules.map((r, i) => (
                      <div key={i} style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: 'var(--accent-blue)' }}>{r.rule}</span>
                          <span style={{ fontSize: 10, background: 'var(--accent-blue-muted)', color: 'var(--accent-blue)', padding: '1px 6px', borderRadius: 4, fontFamily: "'DM Mono',monospace" }}>+{r.score}</span>
                        </div>
                        <ul className="fa-evidence-list">
                          {r.reasons.map((reason, j) => <li key={j}>{reason}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="fa-meta-box">
                    {[
                      ['Transaction ID', txn.id],
                      ['Account',        txn.account],
                      ['Bank / Branch',  `${txn.bank} / ${txn.branch}`],
                      ['IFSC',           txn.ifsc],
                      ['Type',           txn.type],
                      ['Amount',         fmt(txn.amount)],
                      ['Narration',      txn.narration],
                      ['Risk score',     `${txn.score} / 100`],
                      ['Risk level',     txn.riskLevel],
                    ].map(([k, v]) => (
                      <div key={k} className="fa-meta-row">
                        <span className="fa-meta-key">{k}</span>
                        <span className="fa-meta-val" style={{ maxWidth: 160, textAlign: 'right', wordBreak: 'break-word' }}>{v}</span>
                      </div>
                    ))}
                    <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                      <button className="btn-primary" style={{ fontSize: 11, padding: '6px 12px' }}>
                        <i className="ti ti-file-certificate" /> Add to report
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
