import { useState } from 'react'
import toast from 'react-hot-toast'
import { patientAPI } from '../../utils/api'
import { useSessionStore } from '../../store'
import { LANGUAGES, BLOOD_GROUPS } from '../../utils/constants'

export default function PatientForm() {
  const { setPatient } = useSessionStore()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', age: '', gender: 'Male', contact: '', address: '',
    language: 'en', blood_group: '', can_speak: true, can_hear: true,
    primary_complaint: ''
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.name || !form.age || !form.primary_complaint) {
      toast.error('Name, Age, and Chief Complaint are required'); return
    }
    setLoading(true)
    try {
      const { data } = await patientAPI.create({ ...form, age: parseInt(form.age) })
      setPatient(data)
      toast.success(`Patient ${data.name} registered!`)
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to register patient')
    } finally { setLoading(false) }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="page-title">👤 Patient Registration</h2>
        <p className="page-subtitle">Enter patient details to begin consultation</p>
      </div>

      {/* Basic Info */}
      <div className="card mb-5">
        <h3 className="font-semibold text-teal-700 mb-4 flex items-center gap-2">
          <span className="w-7 h-7 bg-teal-100 rounded-lg flex items-center justify-center text-sm">ℹ️</span>
          Basic Information
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1 form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-input" placeholder="Patient full name" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Age *</label>
            <input className="form-input" type="number" min="0" max="150" placeholder="Age" value={form.age} onChange={e => set('age', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select className="form-select" value={form.gender} onChange={e => set('gender', e.target.value)}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="form-group">
            <label className="form-label">Contact / Phone</label>
            <input className="form-input" placeholder="+91 XXXXXXXXXX" value={form.contact} onChange={e => set('contact', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Blood Group</label>
            <select className="form-select" value={form.blood_group} onChange={e => set('blood_group', e.target.value)}>
              <option value="">Not known</option>
              {BLOOD_GROUPS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Preferred Language</label>
            <select className="form-select" value={form.language} onChange={e => set('language', e.target.value)}>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name} – {l.native}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Address</label>
          <input className="form-input" placeholder="Patient address (optional)" value={form.address} onChange={e => set('address', e.target.value)} />
        </div>
        <div className="form-group mb-0">
          <label className="form-label">Chief Complaint / Reason for Visit *</label>
          <input className="form-input" placeholder="e.g. fever, diabetes, chest pain, headache, cold..." value={form.primary_complaint} onChange={e => set('primary_complaint', e.target.value)} />
        </div>
      </div>

      {/* Accessibility */}
      <div className="card mb-5">
        <h3 className="font-semibold text-teal-700 mb-2 flex items-center gap-2">
          <span className="w-7 h-7 bg-purple-100 rounded-lg flex items-center justify-center text-sm">♿</span>
          Communication & Accessibility
        </h3>
        <p className="text-xs text-slate-500 mb-4">Select patient's communication abilities to enable the right interaction mode</p>
        <div className="grid grid-cols-2 gap-4">
          {[
            { key: 'can_speak', label: 'Can Speak', icon: '🗣️', desc: 'Patient can communicate verbally' },
            { key: 'can_hear', label: 'Can Hear', icon: '👂', desc: 'Patient can hear audio responses' },
          ].map(item => (
            <button key={item.key} type="button"
              onClick={() => set(item.key, !form[item.key])}
              className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left cursor-pointer
                ${form[item.key] ? 'border-teal-500 bg-teal-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1">
                <div className="font-semibold text-sm text-slate-800">{item.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                <div className={`mt-2 text-xs font-bold ${form[item.key] ? 'text-teal-600' : 'text-slate-400'}`}>
                  {form[item.key] ? '✅ Yes' : '❌ No'}
                </div>
              </div>
            </button>
          ))}
        </div>
        {(!form.can_speak || !form.can_hear) && (
          <div className="alert alert-info mt-3 mb-0">
            🤟 <strong>Sign Language module will be activated</strong> — Doctor's text will be shown as sign language; patient's signs will be converted to text.
          </div>
        )}
      </div>

      <button className="btn btn-primary text-base py-3 px-8" onClick={handleSubmit} disabled={loading}>
        {loading ? <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full spin" /> : 'Continue to Communication →'}
      </button>
    </div>
  )
}