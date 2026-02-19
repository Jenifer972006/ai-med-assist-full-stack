import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { vitalsAPI, reportAPI } from '../../utils/api'
import { useSessionStore } from '../../store'

const VitalSlider = ({ label, value, onChange, min, max, step=1, unit, status }) => {
  const statusColor = status === 'High' || status === 'High Fever' || status === 'Tachycardia' ? 'text-red-500' :
                      status === 'Borderline' || status === 'Fever' || status === 'Bradycardia' ? 'text-amber-500' : 'text-green-600'
  return (
    <div className="card-sm">
      <div className="text-xs font-semibold text-slate-500 mb-2">{label}</div>
      <div className="flex items-center gap-3 mb-2">
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="vital-slider flex-1" />
        <input type="number" value={value} min={min} max={max} step={step}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="form-input w-20 text-center py-1.5 px-2" />
      </div>
      <div className="flex justify-between items-center">
        <span className="font-semibold text-slate-700">{value} {unit}</span>
        <span className={`text-xs font-bold ${statusColor}`}>{status}</span>
      </div>
    </div>
  )
}

export default function MedicalDetailsForm() {
  const { currentPatient, setReport, setVitals } = useSessionStore()
  const [loading, setLoading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [uploading, setUploading] = useState(false)

  const [vitals, setVitalsForm] = useState({ bp: 120, sugar: 100, temp: 98.6, pulse: 72, weight: '', height: '', oxygen: '' })
  const [illness, setIllness] = useState({ description: '', history: '', allergies: '', current_meds: '' })

  const getStatus = (key, val) => {
    if (key === 'bp') return val > 140 ? 'High' : val > 120 ? 'Borderline' : 'Normal'
    if (key === 'sugar') return val > 200 ? 'High' : val > 140 ? 'Borderline' : 'Normal'
    if (key === 'temp') return val > 103 ? 'High Fever' : val > 100.4 ? 'Fever' : 'Normal'
    if (key === 'pulse') return val > 100 ? 'Tachycardia' : val < 60 ? 'Bradycardia' : 'Normal'
    return 'Normal'
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg','.jpeg','.png'], 'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    onDrop: async (acceptedFiles) => {
      setUploading(true)
      for (const file of acceptedFiles) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('patient_id', currentPatient.id)
        try {
          const { data } = await reportAPI.uploadFile(formData)
          setUploadedFiles(prev => [...prev, { name: file.name, size: data.size_kb, info: data }])
          toast.success(`${file.name} uploaded!`)
        } catch {
          toast.error(`Failed to upload ${file.name}`)
        }
      }
      setUploading(false)
    }
  })

  const handleGenerate = async () => {
    if (!illness.description) { toast.error('Please enter illness description'); return }
    setLoading(true)
    try {
      // Save vitals
      const { data: vitalsData } = await vitalsAPI.record({
        patient_id: currentPatient.id,
        blood_pressure_systolic: vitals.bp,
        blood_pressure_diastolic: 80,
        blood_sugar: vitals.sugar,
        temperature: vitals.temp,
        pulse: vitals.pulse,
        weight: vitals.weight ? parseFloat(vitals.weight) : null,
        height: vitals.height ? parseFloat(vitals.height) : null,
        oxygen_saturation: vitals.oxygen ? parseFloat(vitals.oxygen) : null,
      })
      setVitals(vitalsData)

      // Generate report
      const { data: reportData } = await reportAPI.generate({
        patient_id: currentPatient.id,
        vitals_id: vitalsData.id,
        illness_description: illness.description,
        medical_history: illness.history,
        allergies: illness.allergies,
        current_medications: illness.current_meds,
      })
      setReport(reportData)
      toast.success('Medical report generated!')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to generate report')
    } finally { setLoading(false) }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="page-title">🩺 Medical Details & Vitals</h2>
        <p className="page-subtitle">Record vitals, illness details, and generate AI report</p>
      </div>

      {/* Patient badge */}
      <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 mb-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold">
          {currentPatient?.name?.[0]}
        </div>
        <div>
          <span className="font-semibold text-slate-800">{currentPatient?.name}</span>
          <span className="text-slate-500 text-sm ml-2">• {currentPatient?.age} yrs • {currentPatient?.primary_complaint}</span>
        </div>
      </div>

      {/* Vitals */}
      <div className="card mb-5">
        <h3 className="font-semibold text-teal-700 mb-4 flex items-center gap-2">
          <span>📊</span> Patient Vitals
        </h3>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <VitalSlider label="Blood Pressure (Systolic)" value={vitals.bp} onChange={v => setVitalsForm(f=>({...f,bp:v}))} min={60} max={220} unit="mmHg" status={getStatus('bp', vitals.bp)} />
          <VitalSlider label="Blood Sugar" value={vitals.sugar} onChange={v => setVitalsForm(f=>({...f,sugar:v}))} min={50} max={500} unit="mg/dL" status={getStatus('sugar', vitals.sugar)} />
          <VitalSlider label="Temperature" value={vitals.temp} onChange={v => setVitalsForm(f=>({...f,temp:v}))} min={95} max={108} step={0.1} unit="°F" status={getStatus('temp', vitals.temp)} />
          <VitalSlider label="Pulse Rate" value={vitals.pulse} onChange={v => setVitalsForm(f=>({...f,pulse:v}))} min={30} max={200} unit="bpm" status={getStatus('pulse', vitals.pulse)} />
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { k:'weight', label:'Weight (kg)', placeholder:'e.g. 65' },
            { k:'height', label:'Height (cm)', placeholder:'e.g. 165' },
            { k:'oxygen', label:'O₂ Saturation (%)', placeholder:'e.g. 98' },
          ].map(f => (
            <div key={f.k} className="form-group mb-0">
              <label className="form-label">{f.label}</label>
              <input className="form-input" type="number" placeholder={f.placeholder}
                value={vitals[f.k]} onChange={e => setVitalsForm(v=>({...v,[f.k]:e.target.value}))} />
            </div>
          ))}
        </div>
      </div>

      {/* Illness */}
      <div className="card mb-5">
        <h3 className="font-semibold text-teal-700 mb-4 flex items-center gap-2">
          <span>📝</span> Clinical Information
        </h3>
        <div className="form-group">
          <label className="form-label">Detailed Illness Description *</label>
          <textarea className="form-textarea" rows={4}
            placeholder="Describe symptoms, onset, duration, severity, aggravating/relieving factors..."
            value={illness.description} onChange={e => setIllness(f=>({...f,description:e.target.value}))} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="form-group mb-0">
            <label className="form-label">Medical History</label>
            <textarea className="form-textarea" rows={3}
              placeholder="Previous conditions, surgeries, family history..."
              value={illness.history} onChange={e => setIllness(f=>({...f,history:e.target.value}))} />
          </div>
          <div className="form-group mb-0">
            <label className="form-label">Current Medications</label>
            <textarea className="form-textarea" rows={3}
              placeholder="List any medications currently being taken..."
              value={illness.current_meds} onChange={e => setIllness(f=>({...f,current_meds:e.target.value}))} />
          </div>
        </div>
        <div className="form-group mt-4 mb-0">
          <label className="form-label">Known Allergies</label>
          <input className="form-input" placeholder="e.g. Penicillin, Aspirin, Sulfa drugs, Pollen..."
            value={illness.allergies} onChange={e => setIllness(f=>({...f,allergies:e.target.value}))} />
        </div>
      </div>

      {/* Previous Reports Upload */}
      <div className="card mb-5">
        <h3 className="font-semibold text-teal-700 mb-3 flex items-center gap-2">
          <span>📁</span> Previous Reports (Optional)
        </h3>
        <div {...getRootProps()} className={`border-3 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
          ${isDragActive ? 'border-teal-500 bg-teal-50' : 'border-slate-200 bg-slate-50 hover:border-teal-400 hover:bg-teal-50/50'}`}
          style={{border:'2.5px dashed'}}>
          <input {...getInputProps()} />
          <div className="text-4xl mb-3">📂</div>
          <div className="font-semibold text-slate-700 mb-1">{isDragActive ? 'Drop files here...' : 'Upload Previous Reports'}</div>
          <div className="text-sm text-slate-500 mb-3">Drag & drop or click to browse</div>
          <div className="flex gap-2 justify-center flex-wrap">
            {['PDF','Word (.docx)','JPG/PNG','Scanned Reports'].map(t => (
              <span key={t} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-xs text-slate-500">{t}</span>
            ))}
          </div>
        </div>
        {uploading && <div className="text-center text-sm text-teal-600 mt-2">⏳ Uploading...</div>}
        {uploadedFiles.map((f,i) => (
          <div key={i} className="alert alert-success mt-2 mb-0">
            📄 <strong>{f.name}</strong> ({f.size} KB) — Added to patient record
          </div>
        ))}
      </div>

      <button className="btn btn-primary text-base py-3 px-8" onClick={handleGenerate} disabled={loading}>
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full spin" />
            Generating AI Report...
          </span>
        ) : '🤖 Generate Medical Report →'}
      </button>
    </div>
  )
}