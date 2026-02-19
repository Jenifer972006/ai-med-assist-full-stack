import { useState, useEffect } from 'react'
import { patientAPI, reportAPI } from '../utils/api'
import toast from 'react-hot-toast'

export default function ReportsHistoryPage() {
  const [patients, setPatients] = useState([])
  const [reports, setReports] = useState([])
  const [selectedPatient, setSelectedPatient] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    patientAPI.list().then(({ data }) => setPatients(data)).catch(() => {})
  }, [])

  const loadReports = async (patientId) => {
    setSelectedPatient(patientId)
    if (!patientId) { setReports([]); return }
    setLoading(true)
    try {
      const { data } = await reportAPI.getForPatient(patientId)
      setReports(data)
    } catch { toast.error('Failed to load reports') }
    finally { setLoading(false) }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="page-title">📋 Reports History</h2>
        <p className="page-subtitle">View all medical reports by patient</p>
      </div>

      <div className="form-group mb-5">
        <label className="form-label">Select Patient</label>
        <select className="form-select" value={selectedPatient} onChange={e => loadReports(e.target.value)}>
          <option value="">Choose a patient...</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.name} – {p.primary_complaint}</option>)}
        </select>
      </div>

      {loading && <div className="card text-center py-10 text-slate-400">Loading reports...</div>}

      {!loading && reports.length === 0 && selectedPatient && (
        <div className="card text-center py-10 text-slate-400">
          <div className="text-3xl mb-2">📋</div>
          No reports found for this patient
        </div>
      )}

      <div className="space-y-4">
        {reports.map(r => (
          <div key={r.id} className="card hover:shadow-lg transition-all">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-semibold text-slate-800 mb-1">
                  Report #{r.id} — {new Date(r.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' })}
                </div>
                <div className={`badge risk-badge-${r.risk_level}`}>
                  {r.risk_level === 'High' ? '🔴' : r.risk_level === 'Moderate' ? '🟡' : '🟢'} {r.risk_level} Risk
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-serif font-bold text-teal-600">{r.confidence_score}%</div>
                <div className="text-xs text-slate-400">AI Confidence</div>
                {r.is_verified ? <div className="badge badge-green mt-1">✅ Verified</div> : <div className="badge badge-amber mt-1">⏳ Pending</div>}
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-3">{r.simple_summary?.slice(0, 200)}...</p>
            <div className="flex gap-2 flex-wrap">
              {(r.medicines || []).slice(0,3).map((m,i) => (
                <span key={i} className="badge badge-teal">💊 {m.name?.split('(')[0].trim()}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}