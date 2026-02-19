import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import { useSessionStore, useAuthStore } from '../../store'
import { commAPI } from '../../utils/api'
import { SIGN_ALPHABET } from '../../utils/constants'
import { useSpeechRecognition, speak } from '../../hooks/useSpeech'

function SignDisplay({ text }) {
  if (!text) return null
  const chars = text.toUpperCase().split('').slice(0, 40)
  return (
    <div className="bg-gradient-to-br from-purple-700 to-purple-900 rounded-2xl p-5 text-white">
      <div className="text-xs font-semibold opacity-70 mb-3">🤟 SIGN LANGUAGE DISPLAY</div>
      <div className="flex flex-wrap gap-2">
        {chars.map((c, i) => (
          <div key={i} className="sign-card min-w-[42px]">
            <div className="text-2xl">{SIGN_ALPHABET[c] || '?'}</div>
            <div className="text-xs mt-1 opacity-70">{c}</div>
          </div>
        ))}
      </div>
      <div className="text-xs opacity-50 mt-3">Each emoji represents a hand sign for that letter (ASL-based)</div>
    </div>
  )
}

export default function CommunicationPage() {
  const { currentPatient, setStep, addMessage, messages } = useSessionStore()
  const { doctor } = useAuthStore()
  const [activeTab, setActiveTab] = useState('chat')
  const [docInput, setDocInput] = useState('')
  const [patInput, setPatInput] = useState('')
  const [signDisplay, setSignDisplay] = useState('')
  const [chatMsgs, setChatMsgs] = useState([
    { id: 0, sender: 'doctor', content: `Hello ${currentPatient?.name}! I'm Dr. ${doctor?.name}. How are you feeling today?`, time: new Date().toLocaleTimeString() }
  ])
  const chatRef = useRef(null)
  const needsSign = !currentPatient?.can_speak || !currentPatient?.can_hear

  const docSR = useSpeechRecognition(t => setDocInput(t))
  const patSR = useSpeechRecognition(t => setPatInput(t))

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [chatMsgs])

  const sendDoctorMsg = async () => {
    if (!docInput.trim()) return
    const msg = { sender: 'doctor', content: docInput, time: new Date().toLocaleTimeString() }
    setChatMsgs(m => [...m, msg])
    setSignDisplay(docInput)

    if (!currentPatient.can_hear) {
      // Show sign instead of speaking
    } else {
      speak(docInput, currentPatient.language)
    }

    try {
      await commAPI.sendMessage({ patient_id: currentPatient.id, sender: 'doctor', content: docInput })
    } catch { /* offline ok */ }

    setDocInput('')
  }

  const sendPatientMsg = async (text) => {
    if (!text.trim()) return
    const msg = { sender: 'patient', content: text, time: new Date().toLocaleTimeString() }
    setChatMsgs(m => [...m, msg])
    addMessage(msg)

    const reply = { sender: 'doctor', content: `I understand. I've noted: "${text}". Thank you for letting me know.`, time: new Date().toLocaleTimeString() }
    setTimeout(() => {
      setChatMsgs(m => [...m, reply])
      setSignDisplay(reply.content)
      if (!currentPatient.can_hear) {/* sign */} else speak(reply.content)
    }, 700)

    try {
      await commAPI.sendMessage({ patient_id: currentPatient.id, sender: 'patient', content: text })
    } catch { /* offline ok */ }
    setPatInput('')
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2 className="page-title">💬 Patient–Doctor Communication</h2>
        <p className="page-subtitle">Text, voice, and sign language in one place</p>
      </div>

      {/* Patient banner */}
      <div className="bg-gradient-to-r from-teal-50 to-teal-100 border border-teal-200 rounded-xl p-4 mb-5 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-teal-600 text-white flex items-center justify-center text-xl font-bold">
          {currentPatient?.name?.[0]}
        </div>
        <div>
          <div className="font-semibold text-slate-800">{currentPatient?.name}</div>
          <div className="text-sm text-slate-500">Age {currentPatient?.age} • {currentPatient?.gender} • {currentPatient?.primary_complaint}</div>
        </div>
        <div className="ml-auto flex gap-2">
          {!currentPatient?.can_speak && <span className="badge badge-amber">🤐 Non-verbal</span>}
          {!currentPatient?.can_hear && <span className="badge badge-amber">🦻 Hearing impaired</span>}
          {currentPatient?.can_speak && currentPatient?.can_hear && <span className="badge badge-green">✅ Full communication</span>}
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        <button className={`tab-btn ${activeTab==='chat'?'active':''}`} onClick={() => setActiveTab('chat')}>💬 Chat</button>
        {needsSign && <button className={`tab-btn ${activeTab==='sign'?'active':''}`} onClick={() => setActiveTab('sign')}>🤟 Sign Language</button>}
        <button className={`tab-btn ${activeTab==='voice'?'active':''}`} onClick={() => setActiveTab('voice')}>🎙️ Voice</button>
      </div>

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-2 gap-4 fade-in">
          {/* Doctor Panel */}
          <div className="bg-white rounded-2xl border-2 border-slate-100 overflow-hidden shadow-sm">
            <div className="bg-teal-600 text-white px-4 py-3 flex items-center gap-2 text-sm font-semibold">
              🩺 Dr. {doctor?.name}
            </div>
            <div ref={chatRef} className="h-64 overflow-y-auto p-3 space-y-2 bg-slate-50">
              {chatMsgs.map((m, i) => (
                <div key={i} className={`flex ${m.sender==='doctor'?'justify-end':'justify-start'}`}>
                  <div>
                    <div className={m.sender==='doctor'?'chat-bubble-doctor':'chat-bubble-received'}>{m.content}</div>
                    <div className={`text-xs text-slate-400 mt-0.5 ${m.sender==='doctor'?'text-right':''}`}>{m.time}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t flex gap-2">
              <input className="form-input" placeholder="Type to patient..." value={docInput}
                onChange={e => setDocInput(e.target.value)} onKeyDown={e => e.key==='Enter' && sendDoctorMsg()} />
              <button className={`btn btn-ghost p-2 ${docSR.listening?'text-red-500':''}`}
                onClick={docSR.listening ? docSR.stop : docSR.start} title="Voice input">
                {docSR.listening ? '⏹️' : '🎙️'}
              </button>
              <button className="btn btn-primary px-3" onClick={sendDoctorMsg}>Send</button>
            </div>
          </div>

          {/* Patient Panel */}
          <div className="bg-white rounded-2xl border-2 border-purple-100 overflow-hidden shadow-sm">
            <div className="bg-purple-600 text-white px-4 py-3 flex items-center gap-2 text-sm font-semibold">
              👤 {currentPatient?.name} – Patient
            </div>
            <div className="h-64 overflow-y-auto p-3 space-y-2 bg-slate-50">
              {chatMsgs.filter(m => m.sender==='patient').length === 0 && (
                <div className="text-center text-slate-400 text-sm mt-16">
                  {currentPatient?.can_speak ? 'Patient can type or speak here' : 'Use Sign Language tab'}
                </div>
              )}
              {chatMsgs.filter(m => m.sender==='patient').map((m, i) => (
                <div key={i} className="flex justify-end">
                  <div>
                    <div className="chat-bubble-patient">{m.content}</div>
                    <div className="text-xs text-slate-400 mt-0.5 text-right">{m.time}</div>
                  </div>
                </div>
              ))}
            </div>
            {currentPatient?.can_speak ? (
              <div className="p-3 border-t flex gap-2">
                <input className="form-input" placeholder="Patient types here..." value={patInput}
                  onChange={e => setPatInput(e.target.value)} onKeyDown={e => e.key==='Enter' && sendPatientMsg(patInput)} />
                <button className={`btn btn-ghost p-2 ${patSR.listening?'text-red-500':''}`}
                  onClick={patSR.listening ? patSR.stop : patSR.start}>
                  {patSR.listening ? '⏹️' : '🎙️'}
                </button>
                <button className="btn px-3 bg-purple-600 text-white hover:bg-purple-700" onClick={() => sendPatientMsg(patInput)}>Send</button>
              </div>
            ) : (
              <div className="p-3 border-t bg-purple-50 text-center text-sm text-purple-600 font-medium">
                🤟 Use Sign Language tab to communicate
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sign Language Tab */}
      {activeTab === 'sign' && needsSign && (
        <div className="grid grid-cols-2 gap-4 fade-in">
          <div className="card">
            <h3 className="font-semibold text-purple-700 mb-3">🤟 Patient Signs → Text for Doctor</h3>
            <p className="text-xs text-slate-500 mb-3">Type what the patient is signing (camera integration available in full deployment)</p>
            <div className="form-group">
              <label className="form-label">Interpreted Sign Message</label>
              <div className="flex gap-2">
                <input className="form-input" placeholder="Type patient's sign meaning..." value={patInput} onChange={e => setPatInput(e.target.value)} />
                <button className="btn bg-purple-600 text-white hover:bg-purple-700 px-3" onClick={() => sendPatientMsg(patInput)}>
                  → Doctor
                </button>
              </div>
            </div>
            <div className="alert alert-info mb-0">
              🎥 <strong>Full deployment:</strong> Camera → MediaPipe hand landmarks → CNN/LSTM model → text
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-teal-700 mb-3">🩺 Doctor's Text → Sign Language</h3>
            <div className="form-group">
              <label className="form-label">Doctor's Message</label>
              <div className="flex gap-2">
                <input className="form-input" placeholder="Type message..." value={docInput} onChange={e => setDocInput(e.target.value)} />
                <button className="btn btn-primary px-3" onClick={() => { setSignDisplay(docInput); sendDoctorMsg() }}>Convert</button>
              </div>
            </div>
            {signDisplay ? <SignDisplay text={signDisplay} /> : (
              <div className="bg-purple-50 rounded-xl p-6 text-center text-slate-400 text-sm">
                🤟 Type a message to see sign language
              </div>
            )}
          </div>
        </div>
      )}

      {/* Voice Tab */}
      {activeTab === 'voice' && (
        <div className="card fade-in">
          <h3 className="font-semibold text-teal-700 mb-4">🎙️ Voice Communication</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-teal-50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-3">🩺</div>
              <div className="font-semibold mb-3">Doctor speaks to patient</div>
              <button className={`btn ${docSR.listening ? 'btn-danger' : 'btn-primary'} mb-3`}
                onClick={docSR.listening ? docSR.stop : docSR.start}>
                {docSR.listening ? '⏹️ Stop' : '🎙️ Start Speaking'}
              </button>
              {docInput && (
                <div className="bg-white rounded-xl p-3 text-sm text-left mt-3">
                  <div className="font-medium text-slate-600 mb-1">Recognized:</div>
                  <div className="text-slate-800">{docInput}</div>
                  <div className="flex gap-2 mt-2">
                    <button className="btn btn-primary btn-sm" onClick={sendDoctorMsg}>Send to Patient</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => speak(docInput, currentPatient.language)}>🔊 Play</button>
                  </div>
                </div>
              )}
            </div>
            <div className="bg-purple-50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-3">👤</div>
              <div className="font-semibold mb-3">Patient speaks</div>
              <button className={`btn ${patSR.listening ? 'btn-danger' : 'bg-purple-600 text-white hover:bg-purple-700'} mb-3`}
                onClick={patSR.listening ? patSR.stop : patSR.start}>
                {patSR.listening ? '⏹️ Stop' : '🎙️ Start Listening'}
              </button>
              {patInput && (
                <div className="bg-white rounded-xl p-3 text-sm text-left mt-3">
                  <div className="font-medium text-slate-600 mb-1">Patient said:</div>
                  <div className="text-slate-800">{patInput}</div>
                  <button className="btn bg-purple-600 text-white hover:bg-purple-700 btn-sm mt-2" onClick={() => sendPatientMsg(patInput)}>
                    Send to Doctor
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-5">
        <button className="btn btn-primary" onClick={() => setStep(3)}>Continue to Medical Details →</button>
      </div>
    </div>
  )
}