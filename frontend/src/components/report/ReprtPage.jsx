import { useState } from 'react'
import toast from 'react-hot-toast'
import { reportAPI } from '../../utils/api'
import { useSessionStore, useAuthStore } from '../../store'
import { LANGUAGES, SIGN_ALPHABET } from '../../utils/constants'
import { speak } from '../../hooks/useSpeech'

function RiskBadge({ level }) {
  const cls = `risk-badge-${level}`
  const icons = { High: '🔴', Moderate: '🟡', Normal: '🟢' }
  return <span className={`badge ${cls}`}>{icons[level] || '⚪'} {level} Risk</span>
}

function SignDisplay({ text }) {
  const chars = (text || '').toUpperCase().split('').slice(0, 50)
  return (
    <div className="bg-gradient-to-br from-purple-700 to-indigo-900 rounded-2xl p-5 text-white mt-3">
      <div className="text-xs font-semibold opacity-70 mb-3">🤟 SIGN LANGUAGE</div>
      <div className="flex flex-wrap gap-2">
        {chars.map((c, i) => (
          <div key={i} className="sign-card min-w-[38px]">
            <div className="text-xl">{SIGN_ALPHABET[c] || '?'}</div>
            <div className="text-xs mt-0.5 opacity-70">{c}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ReportPage() {
  const { currentReport, currentPatient } = useSessionStore()
  const { doctor } = useAuthStore()
  const [activeTab, setActiveTab] = useState('summary')
  const [selectedLang, setSelectedLang] = useState(currentPatient?.language || 'en')
  const [translated, setTranslated] = useState({})
  const [translating, setTranslating] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState(currentReport?.is_verified || false)
  const [doctorNotes, setDoctorNotes] = useState('')
  const report = currentReport
  const langName = LANGUAGES.find(l => l.code === selectedLang)?.name || 'English'

  const handleTranslate = async () => {
    if (translated[selectedLang]) return
    setTranslating(true)
    try {
      const { data } = await reportAPI.translate({
        text: report.simple_summary,
        target_language: selectedLang,
        report_id: report.id
      })
      setTranslated(t => ({ ...t, [selectedLang]: data.translated_text }))
    } catch {
      toast.error('Translation failed. Check backend connection.')
    } finally { setTranslating(false) }
  }

  const handleVerify = async () => {
    setVerifying(true)
    try {
      await reportAPI.verify(report.id, { is_verified: true, doctor_notes: doctorNotes })
      setVerified(true)
      toast.success('Report verified and approved!')
    } catch {
      toast.error('Verification failed. Check backend.')
    } finally { setVerifying(false) }
  }

  const downloadReport = () => {
    const content = [
      '═══════════════════════════════════════════',
      '         MEDICARE BRIDGE – MEDICAL REPORT  ',
      '═══════════════════════════════════════════',
      `Date: ${new Date(report.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' })}`,
      `Doctor: Dr. ${doctor?.name} (${doctor?.specialization})`,
      `Hospital: ${doctor?.hospital}`,
      '',
      'PATIENT INFORMATION',
      '───────────────────',
      `Name: ${currentPatient?.name}`,
      `Age: ${currentPatient?.age} years`,
      `Gender: ${currentPatient?.gender}`,
      `Chief Complaint: ${currentPatient?.primary_complaint}`,
      '',
      'CLINICAL SUMMARY',
      '────────────────',
      report.ai_summary,
      '',
      'SIMPLE EXPLANATION',
      '──────────────────',
      report.simple_summary,
      '',
      'RISK ASSESSMENT',
      '───────────────',
      `Risk Level: ${report.risk_level}`,
      `AI Confidence: ${report.confidence_score}%`,
      '',
      'PRESCRIBED MEDICINES',
      '────────────────────',
      ...(report.medicines || []).map(m => `• ${m.name} – ${m.dosage}, ${m.frequency} for ${m.duration}`),
      '',
      'NEXT STEPS',
      '──────────',
      report.next_steps,
      '',
      doctorNotes ? `DOCTOR NOTES: ${doctorNotes}` : '',
      '',
      '⚠️ DISCLAIMER',
      '─────────────',
      `This report was AI-generated and ${verified ? 'VERIFIED' : 'PENDING VERIFICATION'} by Dr. ${doctor?.name}.`,
      "Always follow doctor's advice for treatment decisions.",
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `MedReport_${currentPatient?.name?.replace(' ','_')}_${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Report downloaded!')
  }

  if (!report) return <div className="card text-center text-slate-500">No report generated yet</div>

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="page-title">📋 Medical Report</h2>
        <p className="page-subtitle">AI-generated report with multilingual translation and verification</p>
      </div>

      {/* Status alert */}
      {verified ? (
        <div className="alert alert-success mb-4">
          ✅ <strong>Doctor Verified</strong> — This report has been reviewed and approved by Dr. {doctor?.name}
        </div>
      ) : (
        <div className="alert alert-warning mb-4">
          ⚠️ <strong>AI-Generated – Pending Doctor Verification</strong> — Review and verify before sharing with patient
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        <div className="card-sm text-center">
          <div className="text-2xl font-serif font-bold text-teal-600">{report.confidence_score}%</div>
          <div className="text-xs text-slate-500 mt-1">AI Confidence</div>
        </div>
        <div className="card-sm text-center">
          <RiskBadge level={report.risk_level} />
          <div className="text-xs text-slate-500 mt-1">Risk Level</div>
        </div>
        <div className="card-sm text-center">
          <div className="text-2xl font-serif font-bold text-blue-600">{(report.medicines || []).length}</div>
          <div className="text-xs text-slate-500 mt-1">Medicines</div>
        </div>
        <div className="card-sm text-center">
          <div className="text-base font-semibold text-slate-700">{new Date(report.created_at).toLocaleDateString('en-IN')}</div>
          <div className="text-xs text-slate-500 mt-1">Report Date</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        <button className={`tab-btn ${activeTab==='summary'?'active':''}`} onClick={() => setActiveTab('summary')}>📄 Summary</button>
        <button className={`tab-btn ${activeTab==='translate'?'active':''}`} onClick={() => setActiveTab('translate')}>🌐 Translate</button>
        <button className={`tab-btn ${activeTab==='medicines'?'active':''}`} onClick={() => setActiveTab('medicines')}>💊 Medicines</button>
        <button className={`tab-btn ${activeTab==='verify'?'active':''}`} onClick={() => setActiveTab('verify')}>✅ Verify</button>
      </div>

      {/* Summary Tab */}
      {activeTab === 'summary' && (
        <div className="space-y-4 fade-in">
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-teal-700 flex items-center gap-2">🤖 AI Summary</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => speak(report.simple_summary, currentPatient.language)}>🔊 Read Aloud</button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{report.ai_summary}</p>
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-teal-700">💬 Simple Explanation (For Patient)</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => speak(report.simple_summary, currentPatient.language)}>🔊 Play</button>
            </div>
            <p className="text-slate-700 text-sm leading-loose bg-teal-50 p-4 rounded-xl">{report.simple_summary}</p>
          </div>

          <div className="card">
            <h3 className="font-semibold text-teal-700 mb-3">🔍 Key Findings</h3>
            <div className="space-y-2">
              {(report.key_findings || []).map((f, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="font-medium text-sm">{f.label}</span>
                  <span className="font-semibold text-sm">{f.value}</span>
                  <span className={`badge badge-${f.status==='Normal'?'green':f.status==='Borderline'||f.status==='Moderate'?'amber':'red'}`}>{f.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-teal-700 mb-3">📋 Next Steps</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{report.next_steps}</p>
          </div>

          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={downloadReport}>⬇️ Download Report</button>
            <button className="btn btn-outline" onClick={() => window.print()}>🖨️ Print</button>
            <button className="btn btn-secondary" onClick={() => setActiveTab('translate')}>🌐 Translate</button>
          </div>
        </div>
      )}

      {/* Translate Tab */}
      {activeTab === 'translate' && (
        <div className="space-y-4 fade-in">
          <div className="card">
            <h3 className="font-semibold text-teal-700 mb-4">🌐 Select Patient Language</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {LANGUAGES.map(l => (
                <button key={l.code}
                  className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all cursor-pointer
                    ${selectedLang===l.code ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300'}`}
                  onClick={() => setSelectedLang(l.code)}>
                  {l.native} <span className="text-xs opacity-60">({l.name})</span>
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={handleTranslate} disabled={translating}>
              {translating ? <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full spin" /> : `🌐 Translate to ${langName}`}
            </button>
          </div>

          {(translated[selectedLang] || selectedLang === 'en') && (
            <div className="card fade-in">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-teal-700">📃 {langName} Translation</h3>
                <div className="flex gap-2">
                  <button className="btn btn-secondary btn-sm" onClick={() => speak(translated[selectedLang] || report.simple_summary, selectedLang)}>
                    🔊 Read Aloud
                  </button>
                  {!currentPatient?.can_hear && (
                    <span className="badge badge-purple">🤟 Sign below</span>
                  )}
                </div>
              </div>
              <div className="bg-gradient-to-br from-teal-50 to-slate-50 rounded-xl p-4 text-sm leading-loose whitespace-pre-line text-slate-700">
                {translated[selectedLang] || report.simple_summary}
              </div>
              {!currentPatient?.can_hear && <SignDisplay text={(translated[selectedLang] || report.next_steps).slice(0, 60)} />}
            </div>
          )}

          <div className="card">
            <h3 className="font-semibold text-teal-700 mb-3">💊 Medicines (Simple)</h3>
            {(report.medicines || []).map((m, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
                <span className="text-xl">💊</span>
                <div>
                  <div className="font-semibold text-sm">{m.name}</div>
                  <div className="text-xs text-slate-500">{m.dosage} • {m.frequency} • {m.duration} • {m.notes}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Medicines Tab */}
      {activeTab === 'medicines' && (
        <div className="card fade-in">
          <h3 className="font-semibold text-teal-700 mb-4">💊 Prescribed Medications</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left py-2.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wide rounded-l-lg">Medicine</th>
                  <th className="text-left py-2.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Dosage</th>
                  <th className="text-left py-2.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Frequency</th>
                  <th className="text-left py-2.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Duration</th>
                  <th className="text-left py-2.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wide rounded-r-lg">Notes</th>
                </tr>
              </thead>
              <tbody>
                {(report.medicines || []).map((m, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-teal-50/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-800">💊 {m.name}</td>
                    <td className="py-3 px-4">{m.dosage}</td>
                    <td className="py-3 px-4"><span className="badge badge-teal">{m.frequency}</span></td>
                    <td className="py-3 px-4">{m.duration}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">{m.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="alert alert-warning mt-4 mb-0">
            ⚠️ Medicines are AI-suggested based on complaint. Must be confirmed by Dr. {doctor?.name} before dispensing.
          </div>
        </div>
      )}

      {/* Verify Tab */}
      {activeTab === 'verify' && (
        <div className="space-y-4 fade-in">
          <div className="card">
            <h3 className="font-semibold text-teal-700 mb-1">✅ Doctor Verification Dashboard</h3>
            <p className="text-xs text-slate-500 mb-4">Review AI output and approve or add notes before patient receives report</p>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-50 rounded-xl p-3">
                <div className="text-xs font-bold text-slate-500 mb-2">AI SUMMARY</div>
                <p className="text-sm text-slate-700">{report.simple_summary?.slice(0, 200)}...</p>
              </div>
              <div className="space-y-2">
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="text-xs font-bold text-slate-500 mb-1">RISK</div>
                  <RiskBadge level={report.risk_level} />
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="text-xs font-bold text-slate-500 mb-1">CONFIDENCE</div>
                  <div className="font-semibold text-teal-600">{report.confidence_score}%</div>
                  <div className="mt-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teal-500 to-teal-400 rounded-full transition-all" style={{width:`${report.confidence_score}%`}} />
                  </div>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Doctor's Additional Notes / Corrections</label>
              <textarea className="form-textarea" rows={3} placeholder="Add clinical notes, corrections, or additional observations..."
                value={doctorNotes} onChange={e => setDoctorNotes(e.target.value)} />
            </div>

            {verified ? (
              <div className="alert alert-success mb-0">✅ Report verified on {new Date().toLocaleDateString()}</div>
            ) : (
              <div className="flex gap-3">
                <button className="btn btn-primary" onClick={handleVerify} disabled={verifying}>
                  {verifying ? <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full spin" /> : '✅ Approve & Verify Report'}
                </button>
                <button className="btn btn-danger" onClick={() => toast.error('Report rejected – please regenerate')}>
                  ❌ Reject
                </button>
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-teal-700">📤 Share with Patient</h3>
            </div>
            <div className="flex gap-3">
              <button className="btn btn-primary" onClick={downloadReport} disabled={!verified}>
                ⬇️ Download Final Report
              </button>
              <button className="btn btn-outline" onClick={() => { setActiveTab('translate'); toast.success('Switch to Translate tab to share in patient language') }}>
                🌐 Translate & Share
              </button>
            </div>
            {!verified && <p className="text-xs text-amber-600 mt-2">⚠️ Verify the report first before downloading for the patient</p>}
          </div>
        </div>
      )}
    </div>
  )
}