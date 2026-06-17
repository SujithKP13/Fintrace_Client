import { createContext, useContext, useState } from 'react'

const SEED_USERS = [
  { id:'u001', role:'admin', name:'Arun Menon',  badge:'KL-CCD-001', email:'arun.menon@keralapolice.gov.in',  unit:'Cyber Crime Division — HQ',         avatar:'AM', password:'admin123' },
  { id:'u002', role:'user',  name:'Priya Nair',  badge:'KL-CCD-042', email:'priya.nair@keralapolice.gov.in',  unit:'Cyber Division — Ernakulam',         avatar:'PN', password:'user123'  },
  { id:'u003', role:'user',  name:'Sujith KP',   badge:'KL-CCD-078', email:'sujith.kp@keralapolice.gov.in',   unit:'Cyber Division — Kozhikode',         avatar:'SK', password:'user123'  },
]

const LOG_KEY   = 'ft_activity_log'
const USERS_KEY = 'ft_users'

function loadUsers() {
  try { const s = localStorage.getItem(USERS_KEY); return s ? JSON.parse(s) : SEED_USERS } catch { return SEED_USERS }
}
function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)) }

export function logActivity(userId, userName, action, detail='') {
  try {
    const logs = JSON.parse(localStorage.getItem(LOG_KEY)||'[]')
    logs.unshift({ id: Math.random().toString(36).slice(2), userId, userName, action, detail, timestamp: new Date().toISOString() })
    localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0,500)))
  } catch {}
}

export function getLogs() {
  try { return JSON.parse(localStorage.getItem(LOG_KEY)||'[]') } catch { return [] }
}

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(() => { try { return JSON.parse(sessionStorage.getItem('ft_user')) } catch { return null } })
  const [users, setUsers] = useState(loadUsers)
  const [error, setError] = useState('')

  const login = (email, password) => {
    setError('')
    const found = users.find(u => u.email.toLowerCase()===email.toLowerCase() && u.password===password)
    if (!found) { setError('Invalid email or password.'); return false }
    sessionStorage.setItem('ft_user', JSON.stringify(found))
    setUser(found)
    logActivity(found.id, found.name, 'LOGIN', `Signed in as ${found.role}`)
    return true
  }

  const logout = () => {
    if (user) logActivity(user.id, user.name, 'LOGOUT', '')
    sessionStorage.removeItem('ft_user')
    setUser(null)
  }

  const addUser = (nu) => {
    const created = { ...nu, id:'u'+Math.random().toString(36).slice(2,6), avatar: nu.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(), role: nu.role||'user' }
    const updated = [...users, created]
    setUsers(updated); saveUsers(updated)
    if (user) logActivity(user.id, user.name, 'ADD_USER', `Created account for ${created.name}`)
    return created
  }

  const removeUser = (id) => {
    const target = users.find(u=>u.id===id)
    const updated = users.filter(u=>u.id!==id)
    setUsers(updated); saveUsers(updated)
    if (user && target) logActivity(user.id, user.name, 'REMOVE_USER', `Removed ${target.name}`)
  }

  const trackPage = (page) => { if (user) logActivity(user.id, user.name, 'PAGE_VIEW', page) }

  return (
    <AuthContext.Provider value={{ user, users, error, login, logout, addUser, removeUser, trackPage, setError }}>
      {children}
    </AuthContext.Provider>
  )
}
