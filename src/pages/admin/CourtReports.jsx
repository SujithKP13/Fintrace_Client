import { useState } from 'react'

const REPORTS = [
  { id:'RPT-001', title:'FIR-2024-KL-0471 — Full case report', generated:'2024-06-12', pages:14, alerts:6, status:'ready',  size:'2.4 MB' },
  { id:'RPT-002', title:'High-risk transactions summary',       generated:'2024-06-10', pages:6,  alerts:3, status:'ready',  size:'980 KB' },
  { id:'RPT-003', title:'Crypto transfer deep analysis',        generated:'2024-06-08', pages:8,  alerts:1, status:'ready',  size:'1.1 MB' },
  { id:'RPT-004', title:'Layering pattern evidence report',     generated:'2024-06-07', pages:10, alerts:2, status:'ready',  size:'1.6 MB' },
]

const SECTIONS = [
  { id:'exec',    label:'Executive summary',            checked:true  },
  { id:'chain',   label:'Chain of custody',             checked:true  },
  { id:'txns',    label:'All flagged transactions',     checked:true  },
  { id:'scores',  label:'Risk score breakdown',         checked:true  },
  { id:'timeline',label:'Transaction timeline',         checked:true  },
  { id:'kpi',     label:'KPI statistics',               checked:false },
  { id:'bank',    label:'Bank-wise breakdown',          checked:false },
  { id:'evidence',label:'Evidence appendix',            checked:true  },
]

export default function CourtReports() {
  const [sections, setSections] = useState(SECTIONS)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated]   = useState(false)
  const [selected, setSelected]     = useState(null)

  const toggle = id => setSections(p => p.map(s => s.id===id ? {...s, checked:!s.checked} : s))

  const generate = () => {
    setGenerating(true); setGenerated(false)
    setTimeout(() => { setGenerating(false); setGenerated(true) }, 2200)
  }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Court reports</h1>
          <p className="page-sub">Generate legally formatted PDF reports suitable for FIR submission</p>
        </div>
      </div>

      <div className="cr-layout">
        {/* Builder */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="ft-card">
            <div className="ft-card-header">
              <span className="ft-card-title">Report builder</span>
              <span className="ft-card-meta">configure &amp; generate</span>
            </div>
            <div className="ft-card-body" style={{ display:'flex', flexDirection:'column', gap:14 }}>

              <div className="cr-field">
                <label className="ss-label">Case / FIR number</label>
                <input className="ss-input" defaultValue="FIR-2024-KL-0471" />
              </div>
              <div className="cr-field">
                <label className="ss-label">Investigating officer</label>
                <input className="ss-input" defaultValue="Sub Inspector — Cyber Division" />
              </div>
              <div className="cr-two">
                <div className="cr-field">
                  <label className="ss-label">From date</label>
                  <input className="ss-input" type="date" defaultValue="2024-01-01" />
                </div>
                <div className="cr-field">
                  <label className="ss-label">To date</label>
                  <input className="ss-input" type="date" defaultValue="2024-06-30" />
                </div>
              </div>

              <div className="cr-field">
                <label className="ss-label">Include sections</label>
                <div className="cr-section-grid">
                  {sections.map(s => (
                    <label key={s.id} className="cr-check-row">
                      <input type="checkbox" checked={s.checked} onChange={() => toggle(s.id)} />
                      <span>{s.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                className="btn-primary"
                style={{ width:'100%', justifyContent:'center', padding:'10px' }}
                onClick={generate}
                disabled={generating}
              >
                {generating
                  ? <><span className="spin">◌</span> Generating…</>
                  : <><i className="ti ti-file-certificate" /> Generate PDF report</>}
              </button>

              {generated && (
                <div className="cr-success">
                  <i className="ti ti-circle-check" style={{ fontSize:18, color:'var(--risk-low-text)' }} />
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>Report ready</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>FIR-2024-KL-0471 · {sections.filter(s=>s.checked).length} sections · PDF</div>
                  </div>
                  <button className="btn-primary" style={{ marginLeft:'auto', fontSize:11, padding:'6px 12px' }}>
                    <i className="ti ti-download" /> Download
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Saved reports */}
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Saved reports</span>
            <span className="ft-card-meta">{REPORTS.length} reports</span>
          </div>
          <div style={{ padding:0 }}>
            {REPORTS.map(r => (
              <div
                key={r.id}
                className={`cr-report-row${selected===r.id?' selected':''}`}
                onClick={() => setSelected(selected===r.id ? null : r.id)}
              >
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div className="cr-pdf-icon">
                    <i className="ti ti-file-type-pdf" style={{ fontSize:20, color:'#ef4444' }} />
                  </div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, marginBottom:2 }}>{r.title}</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>
                      {r.id} · {r.pages}pp · {r.alerts} alerts · {r.size}
                    </div>
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:'auto' }}>
                  <span style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>{r.generated}</span>
                  <button className="btn-ghost" style={{ fontSize:11, padding:'5px 10px' }} onClick={e => e.stopPropagation()}>
                    <i className="ti ti-download" /> PDF
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Chain of custody note */}
          <div className="cr-custody-note">
            <i className="ti ti-shield-check" style={{ color:'var(--risk-low-text)', fontSize:16, flexShrink:0 }} />
            <div style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.5 }}>
              All reports include a digitally timestamped chain-of-custody header certifying the integrity of the source data at the time of extraction.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
