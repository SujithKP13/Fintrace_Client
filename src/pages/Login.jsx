import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Login() {
  const { login, error, setError } = useAuth()
  const { isDark, toggle } = useTheme()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    login(email, password); setLoading(false)
  }

  const fill = (e, p) => { setEmail(e); setPassword(p); setError('') }

  return (
    <div className="login-root">
      <div className="login-bg-pattern" aria-hidden="true" />
      <button className="ft-theme-btn login-theme-btn" onClick={toggle} aria-label="Toggle theme">
        <i className={`ti ${isDark ? 'ti-sun' : 'ti-moon'}`} />
      </button>

      <div className="login-card">
        <div className="login-header">
          <div className="login-emblem"><i className="ti ti-shield-check" style={{ fontSize:28, color:'#3b82f6' }} /></div>
          <div className="login-logo-mark">Fin<span>Trace</span> AI</div>
          <div className="login-logo-sub">Kerala Cyber Police · Financial Crime Analysis</div>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="cr-field">
            <label className="ss-label">Official email</label>
            <div className="login-input-wrap">
              <i className="ti ti-mail login-input-icon" />
              <input className="ss-input login-input" type="email" placeholder="name@keralapolice.gov.in"
                value={email} onChange={e => { setEmail(e.target.value); setError('') }} required />
            </div>
          </div>
          <div className="cr-field">
            <label className="ss-label">Password</label>
            <div className="login-input-wrap">
              <i className="ti ti-lock login-input-icon" />
              <input className="ss-input login-input" type="password" placeholder="Enter your password"
                value={password} onChange={e => { setPassword(e.target.value); setError('') }} required />
            </div>
          </div>
          {error && <div className="login-error"><i className="ti ti-alert-circle" /> {error}</div>}
          <button className="btn-primary login-submit" type="submit" disabled={loading}>
            {loading ? <><span className="spin">◌</span> Verifying…</> : <><i className="ti ti-login" /> Sign in to FinTrace</>}
          </button>
        </form>

        <div className="login-demo">
          <div className="login-demo-label">Demo credentials — click to fill</div>
          <div className="login-demo-row">
            <div className="login-demo-card" onClick={() => fill('arun.menon@keralapolice.gov.in','admin123')}>
              <div className="login-demo-role admin-role">Admin</div>
              <div className="login-demo-name">Arun Menon</div>
              <div className="login-demo-hint">Full system access</div>
            </div>
            <div className="login-demo-card" onClick={() => fill('priya.nair@keralapolice.gov.in','user123')}>
              <div className="login-demo-role user-role">User</div>
              <div className="login-demo-name">Priya Nair</div>
              <div className="login-demo-hint">Own files only</div>
            </div>
            <div className="login-demo-card" onClick={() => fill('sujith.kp@keralapolice.gov.in','user123')}>
              <div className="login-demo-role user-role">User</div>
              <div className="login-demo-name">Sujith KP</div>
              <div className="login-demo-hint">Own files only</div>
            </div>
          </div>
        </div>
        <div className="login-footer">Authorised access only · Kerala Police Cyber Crime Division</div>
      </div>
    </div>
  )
}
