import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store'
import { authAPI } from '../utils/api'
import { SPECIALIZATIONS } from '../utils/constants'

export default function AuthPage() {
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name:'', email:'', password:'', hospital:'', specialization:'', phone:'', license_number:'' })
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSignup = async () => {
    if (!form.name || !form.email || !form.password || !form.hospital || !form.specialization) {
      toast.error('Please fill all required fields'); return
    }
    setLoading(true)
    try {
      await authAPI.signup(form)
      toast.success('Account created! Please login.')
      setTab('login')
      setForm(f => ({ ...f, name:'', hospital:'', specialization:'', phone:'', license_number:'' }))
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Signup failed')
    } finally { setLoading(false) }
  }

  const handleLogin = async () => {
    if (!form.email || !form.password) { toast.error('Enter email and password'); return }
    setLoading(true)
    try {
      const { data } = await authAPI.login({ email: form.email, password: form.password })
      setAuth(data.doctor, data.access_token)
      toast.success(`Welcome, Dr. ${data.doctor.name}!`)
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-teal-100 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-teal-600 to-teal-400 rounded-2xl shadow-lg mb-4">
            <span className="text-4xl">🏥</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-teal-800 mb-1">MediCare Bridge</h1>
          <p className="text-slate-500 text-sm">AI-Powered Multilingual Medical Assistant</p>
        </div>

        <div className="card fade-in">
          {/* Tabs */}
          <div className="tab-bar mb-6">
            <button className={`tab-btn ${tab==='login'?'active':''}`} onClick={() => setTab('login')}>Doctor Login</button>
            <button className={`tab-btn ${tab==='signup'?'active':''}`} onClick={() => setTab('signup')}>New Registration</button>
          </div>

          {tab === 'login' ? (
            <div className="fade-in space-y-4">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" placeholder="doctor@hospital.com"
                  value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" placeholder="••••••••"
                  value={form.password} onChange={e => set('password', e.target.value)}
                  onKeyDown={e => e.key==='Enter' && handleLogin()} />
              </div>
              <button className="btn btn-primary w-full justify-center text-base py-3" onClick={handleLogin} disabled={loading}>
                {loading ? <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full spin" /> : '🔐 Login to Dashboard'}
              </button>
              <p className="text-center text-sm text-slate-500 mt-4">
                New doctor?{' '}
                <button className="text-teal-600 font-semibold hover:underline" onClick={() => setTab('signup')}>
                  Register here
                </button>
              </p>
            </div>
          ) : (
            <div className="fade-in space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group mb-0">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="Dr. Name" value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Phone</label>
                  <input className="form-input" placeholder="+91 XXXXXXXXXX" value={form.phone} onChange={e => set('phone', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Hospital / Clinic *</label>
                <input className="form-input" placeholder="Hospital or Clinic name" value={form.hospital} onChange={e => set('hospital', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Specialization *</label>
                <select className="form-select" value={form.specialization} onChange={e => set('specialization', e.target.value)}>
                  <option value="">Select specialization</option>
                  {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Medical License Number</label>
                <input className="form-input" placeholder="MCI/State license number" value={form.license_number} onChange={e => set('license_number', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group mb-0">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" placeholder="doctor@hospital.com" value={form.email} onChange={e => set('email', e.target.value)} />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" placeholder="Min 8 characters" value={form.password} onChange={e => set('password', e.target.value)} />
                </div>
              </div>
              <button className="btn btn-primary w-full justify-center text-base py-3 mt-2" onClick={handleSignup} disabled={loading}>
                {loading ? <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full spin" /> : '✅ Create Account'}
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-4 justify-center mt-6 text-xs text-slate-400">
          <span>🔒 Secure & Encrypted</span>
          <span>🌐 9 Languages</span>
          <span>🤟 Sign Language</span>
          <span>📴 Offline Ready</span>
        </div>
      </div>
    </div>
  )
}