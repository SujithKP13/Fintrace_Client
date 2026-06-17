import { useState, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'

const USER_TRANSACTIONS = {
  u002: [
    { id:1, acct:'XXXX 4521', bank:'SBI',   branch:'Ernakulam', ifsc:'SBIN0001234', region:'Ernakulam', type:'Debit',  amount:845000, date:'2024-03-14', txnType:'NEFT', inactive:false },
    { id:2, acct:'XXXX 3301', bank:'HDFC',  branch:'Kozhikode', ifsc:'HDFC0002341', region:'Kozhikode', type:'Debit',  amount:590000, date:'2024-04-02', txnType:'RTGS', inactive:false },
    { id:3, acct:'XXXX 8812', bank:'Canara',branch:'Thrissur',  ifsc:'CNRB0003412', region:'Thrissur',  type:'Credit', amount:320000, date:'2024-02-19', txnType:'IMPS', inactive:true  },
  ],
  u003: [
    { id:4, acct:'XXXX 7712', bank:'Axis',  branch:'Kozhikode', ifsc:'UTIB0004512', region:'Kozhikode', type:'Debit',  amount:180000, date:'2024-04-28', txnType:'UPI',  inactive:true  },
    { id:5, acct:'XXXX 9045', bank:'ICICI', branch:'Kottayam',  ifsc:'ICIC0005623', region:'Kottayam',  type:'Debit',  amount:95000,  date:'2024-05-07', txnType:'UPI',  inactive:false },
  ],
}

const BANKS    = ['All','SBI','HDFC','Canara','Axis','ICICI']
const TXN_TYPES = ['All','NEFT','RTGS','IMPS','UPI']

export default function UserSmartSort() {
  const { user } = useAuth()
  const myTxns   = USER_TRANSACTIONS[user.id] || []
  const [filters, setFilters] = useState({ bank:'All', txnType:'All', type:'All', amtMin:'', amtMax:'', sortBy:'amount' })
  const set = (k,v) => setFilters(p=>({...p,[k]:v}))

  const results = useMemo(() => {
    let rows = [...myTxns]
    if (filters.bank !== 'All')    rows = rows.filter(r=>r.bank===filters.bank)
    if (filters.txnType !== 'All') rows = rows.filter(r=>r.txnType===filters.txnType)
    if (filters.type !== 'All')    rows = rows.filter(r=>r.type===filters.type)
    if (filters.amtMin)            rows = rows.filter(r=>r.amount>=Number(filters.amtMin))
    if (filters.amtMax)            rows = rows.filter(r=>r.amount<=Number(filters.amtMax))
    rows.sort((a,b)=>filters.sortBy==='amount'?b.amount-a.amount:new Date(b.date)-new Date(a.date))
    return rows
  }, [filters, myTxns])

  const fmt = n => '₹'+n.toLocaleString('en-IN')

  if (myTxns.length === 0) return (
    <div className="page-wrap">
      <div className="page-header"><div><h1 className="page-title">Smart sort</h1><p className="page-sub">Filter your uploaded transactions</p></div></div>
      <div className="ft-card"><div className="ft-card-body" style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>
        <i className="ti ti-upload" style={{fontSize:32,display:'block',marginBottom:12}}/>
        No statements uploaded yet. Upload a file first to see transactions here.
      </div></div>
    </div>
  )

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div><h1 className="page-title">Smart sort</h1><p className="page-sub">Filter your transactions — showing only your uploaded statements</p></div>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <span className="ft-card-meta" style={{fontFamily:"'DM Mono',monospace"}}>{results.length} results</span>
          <button className="btn-ghost" onClick={()=>setFilters({bank:'All',txnType:'All',type:'All',amtMin:'',amtMax:'',sortBy:'amount'})}><i className="ti ti-refresh"/> Reset</button>
        </div>
      </div>

      <div className="ss-layout">
        <aside className="ss-filters ft-card">
          <div className="ft-card-header"><span className="ft-card-title">Filters</span></div>
          <div className="ss-filter-body">
            <div className="ss-filter-group"><label className="ss-label">Bank</label>
              <div className="ss-chip-row">{BANKS.map(b=><button key={b} className={`ss-chip${filters.bank===b?' active':''}`} onClick={()=>set('bank',b)}>{b}</button>)}</div>
            </div>
            <div className="ss-filter-group"><label className="ss-label">Txn mode</label>
              <div className="ss-chip-row">{TXN_TYPES.map(t=><button key={t} className={`ss-chip${filters.txnType===t?' active':''}`} onClick={()=>set('txnType',t)}>{t}</button>)}</div>
            </div>
            <div className="ss-filter-group"><label className="ss-label">Debit / Credit</label>
              <div className="ss-chip-row">{['All','Debit','Credit'].map(t=><button key={t} className={`ss-chip${filters.type===t?' active':''}`} onClick={()=>set('type',t)}>{t}</button>)}</div>
            </div>
            <div className="ss-filter-group"><label className="ss-label">Amount range (₹)</label>
              <div style={{display:'flex',gap:8}}>
                <input className="ss-input" placeholder="Min" type="number" value={filters.amtMin} onChange={e=>set('amtMin',e.target.value)}/>
                <input className="ss-input" placeholder="Max" type="number" value={filters.amtMax} onChange={e=>set('amtMax',e.target.value)}/>
              </div>
            </div>
            <div className="ss-filter-group"><label className="ss-label">Sort by</label>
              <div className="ss-chip-row">{['amount','date'].map(s=><button key={s} className={`ss-chip${filters.sortBy===s?' active':''}`} onClick={()=>set('sortBy',s)}>{s==='amount'?'Amount ↓':'Date ↓'}</button>)}</div>
            </div>
          </div>
        </aside>

        <div className="ft-card">
          <div className="ft-table-scroll">
            <table className="ft-table">
              <thead><tr><th>Account</th><th>Bank</th><th>Branch</th><th>IFSC</th><th>Type</th><th>Amount</th><th>Date</th><th>Dormant</th></tr></thead>
              <tbody>
                {results.length===0
                  ? <tr><td colSpan={8} style={{textAlign:'center',padding:'32px',color:'var(--text-muted)'}}>No transactions match</td></tr>
                  : results.map(r=>(
                    <tr key={r.id}>
                      <td className="ft-acct">{r.acct}</td><td>{r.bank}</td><td>{r.branch}</td>
                      <td style={{fontFamily:"'DM Mono',monospace",fontSize:11}}>{r.ifsc}</td>
                      <td><span className={`type-tag type-${r.type.toLowerCase()}`}>{r.type}</span></td>
                      <td className="ft-amount">{fmt(r.amount)}</td>
                      <td style={{fontFamily:"'DM Mono',monospace",color:'var(--text-muted)'}}>{r.date}</td>
                      <td>{r.inactive?<span className="ft-risk ft-risk-high">Yes</span>:<span className="ft-risk ft-risk-low">No</span>}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
