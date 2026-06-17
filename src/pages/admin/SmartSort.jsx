import { useState, useMemo } from 'react'

const ALL_TRANSACTIONS = [
  { id:1,  acct:'XXXX 4521', bank:'SBI',     branch:'Ernakulam',          ifsc:'SBIN0001234', region:'Ernakulam',      state:'Kerala', type:'Debit',  amount:845000,  date:'2024-03-14', txnType:'NEFT', inactive:false },
  { id:2,  acct:'XXXX 3301', bank:'HDFC',    branch:'Kozhikode',          ifsc:'HDFC0002341', region:'Kozhikode',      state:'Kerala', type:'Debit',  amount:590000,  date:'2024-04-02', txnType:'RTGS', inactive:false },
  { id:3,  acct:'XXXX 8812', bank:'Canara',  branch:'Thrissur',           ifsc:'CNRB0003412', region:'Thrissur',       state:'Kerala', type:'Credit', amount:320000,  date:'2024-02-19', txnType:'IMPS', inactive:true  },
  { id:4,  acct:'XXXX 7712', bank:'Axis',    branch:'Thiruvananthapuram', ifsc:'UTIB0004512', region:'Trivandrum',     state:'Kerala', type:'Debit',  amount:180000,  date:'2024-04-28', txnType:'UPI',  inactive:true  },
  { id:5,  acct:'XXXX 9045', bank:'ICICI',   branch:'Kottayam',           ifsc:'ICIC0005623', region:'Kottayam',       state:'Kerala', type:'Debit',  amount:95000,   date:'2024-05-07', txnType:'UPI',  inactive:false },
  { id:6,  acct:'XXXX 2277', bank:'Federal', branch:'Palakkad',           ifsc:'FDRL0006734', region:'Palakkad',       state:'Kerala', type:'Credit', amount:62000,   date:'2024-06-11', txnType:'NEFT', inactive:false },
  { id:7,  acct:'XXXX 5543', bank:'SBI',     branch:'Kollam',             ifsc:'SBIN0007845', region:'Kollam',         state:'Kerala', type:'Debit',  amount:430000,  date:'2024-01-22', txnType:'RTGS', inactive:false },
  { id:8,  acct:'XXXX 6610', bank:'HDFC',    branch:'Thrissur',           ifsc:'HDFC0008956', region:'Thrissur',       state:'Kerala', type:'Credit', amount:275000,  date:'2024-03-05', txnType:'IMPS', inactive:true  },
  { id:9,  acct:'XXXX 1122', bank:'Canara',  branch:'Ernakulam',          ifsc:'CNRB0009067', region:'Ernakulam',      state:'Kerala', type:'Debit',  amount:1200000, date:'2024-05-30', txnType:'NEFT', inactive:false },
  { id:10, acct:'XXXX 3398', bank:'Axis',    branch:'Kozhikode',          ifsc:'UTIB0001178', region:'Kozhikode',      state:'Kerala', type:'Credit', amount:50000,   date:'2024-02-14', txnType:'UPI',  inactive:false },
]

const BANKS    = ['All', 'SBI', 'HDFC', 'Canara', 'Axis', 'ICICI', 'Federal']
const REGIONS  = ['All', 'Ernakulam', 'Kozhikode', 'Thrissur', 'Trivandrum', 'Kottayam', 'Palakkad', 'Kollam']
const TXN_TYPES = ['All', 'NEFT', 'RTGS', 'IMPS', 'UPI']

export default function SmartSort() {
  const [filters, setFilters] = useState({
    bank: 'All', region: 'All', txnType: 'All',
    type: 'All', inactiveOnly: false,
    amtMin: '', amtMax: '', ifsc: '', sortBy: 'amount',
  })

  const set = (k, v) => setFilters(p => ({ ...p, [k]: v }))

  const results = useMemo(() => {
    let rows = [...ALL_TRANSACTIONS]
    if (filters.bank !== 'All')    rows = rows.filter(r => r.bank === filters.bank)
    if (filters.region !== 'All')  rows = rows.filter(r => r.region === filters.region)
    if (filters.txnType !== 'All') rows = rows.filter(r => r.txnType === filters.txnType)
    if (filters.type !== 'All')    rows = rows.filter(r => r.type === filters.type)
    if (filters.inactiveOnly)      rows = rows.filter(r => r.inactive)
    if (filters.ifsc)              rows = rows.filter(r => r.ifsc.toLowerCase().includes(filters.ifsc.toLowerCase()))
    if (filters.amtMin)            rows = rows.filter(r => r.amount >= Number(filters.amtMin))
    if (filters.amtMax)            rows = rows.filter(r => r.amount <= Number(filters.amtMax))
    rows.sort((a, b) => filters.sortBy === 'amount' ? b.amount - a.amount : new Date(b.date) - new Date(a.date))
    return rows
  }, [filters])

  const fmt = n => '₹' + n.toLocaleString('en-IN')
  const resetFilters = () => setFilters({ bank:'All', region:'All', txnType:'All', type:'All', inactiveOnly:false, amtMin:'', amtMax:'', ifsc:'', sortBy:'amount' })

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Smart sort</h1>
          <p className="page-sub">Filter transactions across 8 dimensions to isolate suspicious activity</p>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <span className="ft-card-meta" style={{ fontFamily:"'DM Mono',monospace" }}>{results.length} results</span>
          <button className="btn-ghost" onClick={resetFilters}><i className="ti ti-refresh" /> Reset</button>
          <button className="btn-primary"><i className="ti ti-table-export" /> Export</button>
        </div>
      </div>

      <div className="ss-layout">
        {/* Filter panel */}
        <aside className="ss-filters ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Filters</span>
            <i className="ti ti-adjustments-horizontal" style={{ color:'var(--text-muted)', fontSize:15 }} />
          </div>
          <div className="ss-filter-body">

            <div className="ss-filter-group">
              <label className="ss-label">IFSC code</label>
              <input className="ss-input" placeholder="e.g. SBIN0001234"
                value={filters.ifsc} onChange={e => set('ifsc', e.target.value)} />
            </div>

            <div className="ss-filter-group">
              <label className="ss-label">Bank</label>
              <div className="ss-chip-row">
                {BANKS.map(b => (
                  <button key={b} className={`ss-chip${filters.bank===b?' active':''}`} onClick={() => set('bank', b)}>{b}</button>
                ))}
              </div>
            </div>

            <div className="ss-filter-group">
              <label className="ss-label">Region / District</label>
              <div className="ss-chip-row">
                {REGIONS.map(r => (
                  <button key={r} className={`ss-chip${filters.region===r?' active':''}`} onClick={() => set('region', r)}>{r}</button>
                ))}
              </div>
            </div>

            <div className="ss-filter-group">
              <label className="ss-label">Transaction type</label>
              <div className="ss-chip-row">
                {TXN_TYPES.map(t => (
                  <button key={t} className={`ss-chip${filters.txnType===t?' active':''}`} onClick={() => set('txnType', t)}>{t}</button>
                ))}
              </div>
            </div>

            <div className="ss-filter-group">
              <label className="ss-label">Debit / Credit</label>
              <div className="ss-chip-row">
                {['All','Debit','Credit'].map(t => (
                  <button key={t} className={`ss-chip${filters.type===t?' active':''}`} onClick={() => set('type', t)}>{t}</button>
                ))}
              </div>
            </div>

            <div className="ss-filter-group">
              <label className="ss-label">Amount range (₹)</label>
              <div style={{ display:'flex', gap:8 }}>
                <input className="ss-input" placeholder="Min" type="number"
                  value={filters.amtMin} onChange={e => set('amtMin', e.target.value)} />
                <input className="ss-input" placeholder="Max" type="number"
                  value={filters.amtMax} onChange={e => set('amtMax', e.target.value)} />
              </div>
            </div>

            <div className="ss-filter-group">
              <label className="ss-toggle-row">
                <input type="checkbox" checked={filters.inactiveOnly}
                  onChange={e => set('inactiveOnly', e.target.checked)} />
                <span>Dormant accounts only</span>
              </label>
            </div>

            <div className="ss-filter-group">
              <label className="ss-label">Sort by</label>
              <div className="ss-chip-row">
                {['amount','date'].map(s => (
                  <button key={s} className={`ss-chip${filters.sortBy===s?' active':''}`} onClick={() => set('sortBy', s)}>
                    {s === 'amount' ? 'Amount ↓' : 'Date ↓'}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </aside>

        {/* Results table */}
        <div className="ss-results">
          <div className="ft-card">
            <div className="ft-table-scroll">
              <table className="ft-table">
                <thead>
                  <tr>
                    <th>Account</th><th>Bank</th><th>Branch</th>
                    <th>IFSC</th><th>Type</th><th>Amount</th>
                    <th>Date</th><th>Dormant</th>
                  </tr>
                </thead>
                <tbody>
                  {results.length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign:'center', padding:'32px', color:'var(--text-muted)' }}>No transactions match the current filters</td></tr>
                  ) : results.map(r => (
                    <tr key={r.id}>
                      <td className="ft-acct">{r.acct}</td>
                      <td>{r.bank}</td>
                      <td>{r.branch}</td>
                      <td style={{ fontFamily:"'DM Mono',monospace", fontSize:11 }}>{r.ifsc}</td>
                      <td>
                        <span className={`type-tag ${r.type === 'Debit' ? 'type-debit' : 'type-credit'}`}>{r.type}</span>
                      </td>
                      <td className="ft-amount">{fmt(r.amount)}</td>
                      <td style={{ fontFamily:"'DM Mono',monospace", color:'var(--text-muted)' }}>{r.date}</td>
                      <td>
                        {r.inactive
                          ? <span className="ft-risk ft-risk-high">Yes</span>
                          : <span className="ft-risk ft-risk-low">No</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
