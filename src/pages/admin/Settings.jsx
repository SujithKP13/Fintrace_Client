import { useState } from 'react'

function Toggle({ checked, onChange }) {
  return (
    <button
      role="switch" aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width:38, height:20, borderRadius:10, border:'none', cursor:'pointer', padding:2,
        background: checked ? 'var(--accent-blue)' : 'var(--bar-track)',
        transition:'background 0.2s', position:'relative', flexShrink:0,
      }}
    >
      <div style={{
        width:16, height:16, borderRadius:'50%', background:'#fff',
        transform: checked ? 'translateX(18px)' : 'translateX(0)',
        transition:'transform 0.2s',
      }} />
    </button>
  )
}

function Section({ title, children }) {
  return (
    <div className="ft-card">
      <div className="ft-card-header"><span className="ft-card-title">{title}</span></div>
      <div className="ft-card-body" style={{ display:'flex', flexDirection:'column', gap:16 }}>{children}</div>
    </div>
  )
}

function Field({ label, sub, children }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16 }}>
      <div>
        <div style={{ fontSize:13, fontWeight:500 }}>{label}</div>
        {sub && <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2, fontFamily:"'DM Mono',monospace" }}>{sub}</div>}
      </div>
      <div style={{ flexShrink:0 }}>{children}</div>
    </div>
  )
}

export default function Settings() {
  const [notifs, setNotifs] = useState({ highRisk:true, newUpload:true, reportReady:true, daily:false })
  const [sys, setSys]       = useState({ autoFlag:true, ocr:true, dormantMonths:6, riskThreshold:60 })
  const [saved, setSaved]   = useState(false)

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Configure system preferences, notifications, and security</p>
        </div>
        <button className="btn-primary" onClick={save}>
          {saved ? <><i className="ti ti-check" /> Saved!</> : <><i className="ti ti-device-floppy" /> Save changes</>}
        </button>
      </div>

      <div className="st-layout">
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Profile */}
          <Section title="Investigator profile">
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ width:52, height:52, borderRadius:'50%', background:'var(--accent-blue)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, fontWeight:700, color:'#fff' }}>KP</div>
              <div>
                <div style={{ fontSize:14, fontWeight:600 }}>Kerala Police</div>
                <div style={{ fontSize:12, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace" }}>Cyber Crime Division · Ernakulam</div>
              </div>
              <button className="btn-ghost" style={{ marginLeft:'auto', fontSize:11 }}><i className="ti ti-edit" /> Edit</button>
            </div>
            <div className="cr-two">
              <div className="cr-field"><label className="ss-label">Full name</label><input className="ss-input" defaultValue="Sub Inspector K P" /></div>
              <div className="cr-field"><label className="ss-label">Badge number</label><input className="ss-input" defaultValue="KL-CCD-0471" /></div>
            </div>
            <div className="cr-field"><label className="ss-label">Station / unit</label><input className="ss-input" defaultValue="Cyber Crime Division, Ernakulam" /></div>
          </Section>

          {/* Security */}
          <Section title="Security">
            <Field label="Two-factor authentication" sub="Require OTP on every login">
              <Toggle checked={true} onChange={() => {}} />
            </Field>
            <Field label="Session timeout" sub="Auto logout after inactivity">
              <select className="ss-input" style={{ width:130 }}>
                <option>30 minutes</option><option>1 hour</option><option>4 hours</option>
              </select>
            </Field>
            <div>
              <button className="btn-ghost" style={{ fontSize:12 }}><i className="ti ti-key" /> Change password</button>
            </div>
          </Section>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Notifications */}
          <Section title="Notifications">
            {[
              ['highRisk',    'High risk alert detected',   'Push when a HIGH risk transaction is flagged'],
              ['newUpload',   'New statement uploaded',     'Push when a file is successfully parsed'],
              ['reportReady', 'Court report generated',     'Push when a PDF report is ready'],
              ['daily',       'Daily summary digest',       'Email summary of daily case activity'],
            ].map(([k, label, sub]) => (
              <Field key={k} label={label} sub={sub}>
                <Toggle checked={notifs[k]} onChange={v => setNotifs(p => ({...p, [k]:v}))} />
              </Field>
            ))}
          </Section>

          {/* System */}
          <Section title="Analysis settings">
            <Field label="Auto-flag on upload" sub="Run fraud detection immediately after parse">
              <Toggle checked={sys.autoFlag} onChange={v => setSys(p => ({...p, autoFlag:v}))} />
            </Field>
            <Field label="OCR on PDF upload" sub="Extract text from scanned statements">
              <Toggle checked={sys.ocr} onChange={v => setSys(p => ({...p, ocr:v}))} />
            </Field>
            <Field label="Dormant account threshold" sub="Months of inactivity to flag as dormant">
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <input className="ss-input" type="number" value={sys.dormantMonths} style={{ width:70 }}
                  onChange={e => setSys(p => ({...p, dormantMonths:e.target.value}))} />
                <span style={{ fontSize:12, color:'var(--text-muted)' }}>months</span>
              </div>
            </Field>
            <Field label="Risk score alert threshold" sub="Minimum score to create a fraud alert">
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <input className="ss-input" type="number" value={sys.riskThreshold} style={{ width:70 }}
                  onChange={e => setSys(p => ({...p, riskThreshold:e.target.value}))} />
                <span style={{ fontSize:12, color:'var(--text-muted)' }}>/ 100</span>
              </div>
            </Field>
          </Section>

          {/* About */}
          <div className="ft-card">
            <div className="ft-card-body">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:700 }}>FinTrace AI <span style={{ color:'var(--accent-blue)' }}>v1.0.0</span></div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', fontFamily:"'DM Mono',monospace", marginTop:3 }}>Kerala Cyber Police · Financial Crime Analysis System</div>
                </div>
                <div className="ft-risk ft-risk-low" style={{ fontSize:11 }}>System OK</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
