import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { patientAPI } from '../utils/api'
import { LANGUAGES } from '../utils/constants'

export default function PatientsPage() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    patientAPI.list()
      .then(({ data }) => setPatients(data))
      .catch(() => toast.error('Failed to load patients'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.primary_complaint?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="page-title">👥 My Patients</h2>
        <p className="page-subtitle">{patients.length} patients registered</p>
      </div>

      <div className="mb-4">
        <input className="form-input" placeholder="🔍 Search by name or complaint..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="card text-center py-12">
          <div className="spinner w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full spin mx-auto mb-3" />
          <div className="text-slate-500">Loading patients...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">
          <div className="text-4xl mb-3">👥</div>
          <div className="font-semibold">{search ? 'No patients match your search' : 'No patients yet'}</div>
          <div className="text-sm mt-1">Start a new consultation to register a patient</div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(p => (
            <div key={p.id} className="card hover:shadow-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 text-white flex items-center justify-center font-bold text-xl flex-shrink-0">
                  {p.name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-slate-800">{p.name}</span>
                    <span className="badge badge-teal">{p.age} yrs</span>
                    <span className="badge badge-blue">{p.gender}</span>
                    {!p.can_speak && <span className="badge badge-amber">🤐 Non-verbal</span>}
                    {!p.can_hear && <span className="badge badge-amber">🦻 Deaf</span>}
                  </div>
                  <div className="text-sm text-slate-600 mb-1">
                    <span className="font-medium">Chief Complaint:</span> {p.primary_complaint}
                  </div>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span>📞 {p.contact || 'No contact'}</span>
                    <span>🌐 {LANGUAGES.find(l=>l.code===p.language)?.native || p.language}</span>
                    <span>📅 {new Date(p.created_at).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}