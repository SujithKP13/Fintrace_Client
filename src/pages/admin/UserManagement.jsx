import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function UserManagement() {
  const { users, addUser, removeUser, user: me } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [confirm,  setConfirm]  = useState(null)
  const [saved,    setSaved]    = useState(false)
  const [form, setForm] = useState({ name:'', email:'', badge:'', unit:'', role:'user', password:'' })
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  const handleAdd = (e) => {
    e.preventDefault(); addUser(form)
    setForm({ name:'', email:'', badge:'', unit:'', role:'user', password:'' })
    setShowForm(false); setSaved(true); setTimeout(()=>setSaved(false),2500)
  }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div><h1 className="page-title">User management</h1><p className="page-sub">Add, remove and manage investigator accounts</p></div>
        <button className="btn-primary" onClick={()=>setShowForm(p=>!p)}>
          <i className={`ti ${showForm?'ti-x':'ti-user-plus'}`}/>{showForm?'Cancel':'Add user'}
        </button>
      </div>

      {saved && <div className="cr-success"><i className="ti ti-circle-check" style={{fontSize:18,color:'var(--risk-low-text)'}}/><span style={{fontSize:13,fontWeight:600}}>User created successfully</span></div>}

      {showForm && (
        <div className="ft-card">
          <div className="ft-card-header"><span className="ft-card-title">New investigator account</span></div>
          <div className="ft-card-body">
            <form onSubmit={handleAdd} style={{display:'flex',flexDirection:'column',gap:14}}>
              <div className="cr-two">
                <div className="cr-field"><label className="ss-label">Full name</label><input className="ss-input" required placeholder="e.g. Rahul Nair" value={form.name} onChange={e=>set('name',e.target.value)}/></div>
                <div className="cr-field"><label className="ss-label">Badge number</label><input className="ss-input" required placeholder="KL-CCD-099" value={form.badge} onChange={e=>set('badge',e.target.value)}/></div>
              </div>
              <div className="cr-field"><label className="ss-label">Official email</label><input className="ss-input" type="email" required placeholder="name@keralapolice.gov.in" value={form.email} onChange={e=>set('email',e.target.value)}/></div>
              <div className="cr-two">
                <div className="cr-field"><label className="ss-label">Unit / Station</label><input className="ss-input" required placeholder="Cyber Division — Thrissur" value={form.unit} onChange={e=>set('unit',e.target.value)}/></div>
                <div className="cr-field">
                  <label className="ss-label">Role</label>
                  <div className="ss-chip-row">
                    {['user','admin'].map(r=><button key={r} type="button" className={`ss-chip${form.role===r?' active':''}`} onClick={()=>set('role',r)}>{r==='admin'?'Admin':'Investigator'}</button>)}
                  </div>
                </div>
              </div>
              <div className="cr-field"><label className="ss-label">Temporary password</label><input className="ss-input" required placeholder="They can change this on first login" value={form.password} onChange={e=>set('password',e.target.value)}/></div>
              <div style={{display:'flex',gap:8}}>
                <button type="submit" className="btn-primary"><i className="ti ti-user-plus"/> Create account</button>
                <button type="button" className="btn-ghost" onClick={()=>setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="ft-card">
        <div className="ft-card-header"><span className="ft-card-title">All accounts</span><span className="ft-card-meta">{users.length} users</span></div>
        <div className="ft-table-scroll">
          <table className="ft-table">
            <thead><tr><th>Investigator</th><th>Email</th><th>Badge</th><th>Unit</th><th>Role</th><th>Action</th></tr></thead>
            <tbody>
              {users.map(u=>(
                <tr key={u.id}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div style={{width:30,height:30,borderRadius:'50%',flexShrink:0,background:u.role==='admin'?'#1d4ed8':'var(--accent-blue-muted)',color:u.role==='admin'?'#fff':'var(--accent-blue)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700}}>{u.avatar}</div>
                      <span style={{fontWeight:500}}>{u.name}</span>
                      {u.id===me.id&&<span style={{fontSize:10,color:'var(--text-muted)',fontFamily:"'DM Mono',monospace"}}>(you)</span>}
                    </div>
                  </td>
                  <td style={{fontFamily:"'DM Mono',monospace",fontSize:11}}>{u.email}</td>
                  <td style={{fontFamily:"'DM Mono',monospace",fontSize:11}}>{u.badge}</td>
                  <td style={{fontSize:12,color:'var(--text-secondary)'}}>{u.unit}</td>
                  <td><span className={u.role==='admin'?'role-badge-admin':'role-badge-user'}>{u.role==='admin'?'Admin':'Investigator'}</span></td>
                  <td>
                    {u.id!==me.id ? (confirm===u.id
                      ? <div style={{display:'flex',gap:6}}><button className="btn-primary" style={{fontSize:11,padding:'4px 10px',background:'#ef4444'}} onClick={()=>{removeUser(u.id);setConfirm(null)}}>Confirm</button><button className="btn-ghost" style={{fontSize:11,padding:'4px 10px'}} onClick={()=>setConfirm(null)}>Cancel</button></div>
                      : <button className="btn-ghost" style={{fontSize:11,padding:'4px 10px',color:'var(--risk-high-text)'}} onClick={()=>setConfirm(u.id)}><i className="ti ti-trash"/> Remove</button>
                    ) : <span style={{fontSize:11,color:'var(--text-muted)'}}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
