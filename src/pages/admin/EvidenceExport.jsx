import { useState } from 'react'

const COLUMNS = [
  { id:'acct',      label:'Account number',   checked:true  },
  { id:'bank',      label:'Bank name',         checked:true  },
  { id:'branch',    label:'Branch',            checked:true  },
  { id:'ifsc',      label:'IFSC code',         checked:true  },
  { id:'amount',    label:'Amount (₹)',        checked:true  },
  { id:'date',      label:'Date',              checked:true  },
  { id:'type',      label:'Txn type',          checked:true  },
  { id:'fraudType', label:'Fraud category',    checked:true  },
  { id:'risk',      label:'Risk level',        checked:true  },
  { id:'score',     label:'Risk score',        checked:false },
  { id:'txnId',     label:'Transaction ID',    checked:false },
  { id:'notes',     label:'Investigator notes',checked:false },
]

const PREVIEW_DATA = [
  { acct:'XXXX 4521', bank:'SBI',     branch:'Ernakulam',  ifsc:'SBIN0001234', amount:'8,45,000', date:'14 Mar 2024', type:'NEFT', fraudType:'Crypto transfer',       risk:'HIGH' },
  { acct:'XXXX 3301', bank:'HDFC',    branch:'Kozhikode',  ifsc:'HDFC0002341', amount:'5,90,000', date:'02 Apr 2024', type:'RTGS', fraudType:'Layering pattern',       risk:'HIGH' },
  { acct:'XXXX 8812', bank:'Canara',  branch:'Thrissur',   ifsc:'CNRB0003412', amount:'3,20,000', date:'19 Feb 2024', type:'IMPS', fraudType:'Layering pattern',       risk:'HIGH' },
  { acct:'XXXX 7712', bank:'Axis',    branch:'Trivandrum', ifsc:'UTIB0004512', amount:'1,80,000', date:'28 Apr 2024', type:'UPI',  fraudType:'Dormant reactivation',   risk:'MED'  },
  { acct:'XXXX 9045', bank:'ICICI',   branch:'Kottayam',   ifsc:'ICIC0005623', amount:'95,000',   date:'07 May 2024', type:'UPI',  fraudType:'UPI fraud',              risk:'MED'  },
]

export default function EvidenceExport() {
  const [columns, setColumns]   = useState(COLUMNS)
  const [format, setFormat]     = useState('xlsx')
  const [dataset, setDataset]   = useState('flagged')
  const [exporting, setExporting] = useState(false)
  const [done, setDone]           = useState(false)

  const toggle = id => setColumns(p => p.map(c => c.id===id ? {...c, checked:!c.checked} : c))
  const selected = columns.filter(c => c.checked)

  const doExport = () => {
    setExporting(true); setDone(false)
    setTimeout(() => { setExporting(false); setDone(true) }, 1800)
  }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Evidence export</h1>
          <p className="page-sub">Export structured transaction data as Excel or CSV for court submission</p>
        </div>
      </div>

      <div className="cr-layout">
        {/* Config panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="ft-card">
            <div className="ft-card-header">
              <span className="ft-card-title">Export settings</span>
            </div>
            <div className="ft-card-body" style={{ display:'flex', flexDirection:'column', gap:14 }}>

              <div className="cr-field">
                <label className="ss-label">Dataset</label>
                <div className="ss-chip-row">
                  {[['flagged','Flagged only'],['all','All transactions'],['high','High risk only']].map(([v,l]) => (
                    <button key={v} className={`ss-chip${dataset===v?' active':''}`} onClick={() => setDataset(v)}>{l}</button>
                  ))}
                </div>
              </div>

              <div className="cr-field">
                <label className="ss-label">Output format</label>
                <div className="ss-chip-row">
                  {[['xlsx','Excel (XLSX)'],['csv','CSV'],['json','JSON']].map(([v,l]) => (
                    <button key={v} className={`ss-chip${format===v?' active':''}`} onClick={() => setFormat(v)}>{l}</button>
                  ))}
                </div>
              </div>

              <div className="cr-field">
                <label className="ss-label">Columns to include ({selected.length}/{columns.length})</label>
                <div className="cr-section-grid">
                  {columns.map(c => (
                    <label key={c.id} className="cr-check-row">
                      <input type="checkbox" checked={c.checked} onChange={() => toggle(c.id)} />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="cr-field">
                <label className="ss-label">Date range</label>
                <div className="cr-two">
                  <input className="ss-input" type="date" defaultValue="2024-01-01" />
                  <input className="ss-input" type="date" defaultValue="2024-06-30" />
                </div>
              </div>

              <button className="btn-primary" style={{ width:'100%', justifyContent:'center', padding:'10px' }} onClick={doExport} disabled={exporting}>
                {exporting
                  ? <><span className="spin">◌</span> Preparing file…</>
                  : <><i className="ti ti-table-export" /> Export {dataset === 'flagged' ? '18' : dataset==='high'?'3':'247'} records as {format.toUpperCase()}</>}
              </button>

              {done && (
                <div className="cr-success">
                  <i className="ti ti-circle-check" style={{ fontSize:18, color:'var(--risk-low-text)' }} />
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>File ready</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>
                      fintrace_evidence_{new Date().toISOString().slice(0,10)}.{format}
                    </div>
                  </div>
                  <button className="btn-primary" style={{ marginLeft:'auto', fontSize:11, padding:'6px 12px' }}>
                    <i className="ti ti-download" /> Download
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Data preview</span>
            <span className="ft-card-meta">first 5 rows · {selected.length} cols</span>
          </div>
          <div style={{ padding:0, overflowX:'auto' }}>
            <table className="ft-table">
              <thead>
                <tr>
                  {selected.map(c => <th key={c.id}>{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {PREVIEW_DATA.map((row, i) => (
                  <tr key={i}>
                    {selected.map(c => (
                      <td key={c.id}>
                        {c.id === 'risk'
                          ? <span className={`ft-risk ft-risk-${row.risk?.toLowerCase()}`}>{row[c.id]}</span>
                          : c.id === 'fraudType'
                          ? <span className="ft-fraud-pill">{row[c.id]}</span>
                          : c.id === 'acct'
                          ? <span className="ft-acct">{row[c.id]}</span>
                          : c.id === 'amount'
                          ? <span className="ft-amount">₹{row[c.id]}</span>
                          : row[c.id] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding:'12px 16px', borderTop:'0.5px solid var(--border-subtle)', fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>
            Showing 5 of {dataset==='flagged'?18:dataset==='high'?3:247} rows · {selected.length} columns selected
          </div>
        </div>
      </div>
    </div>
  )
}
