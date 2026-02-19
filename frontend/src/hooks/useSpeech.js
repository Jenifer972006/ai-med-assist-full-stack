import { useState, useRef, useCallback } from 'react'

export function useSpeechRecognition(onResult) {
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)

  const start = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      alert('Speech recognition not supported. Use Google Chrome.')
      return
    }
    const r = new SR()
    r.continuous = false
    r.interimResults = false
    r.lang = 'en-IN'
    r.onresult = (e) => {
      onResult(e.results[0][0].transcript)
      setListening(false)
    }
    r.onerror = () => setListening(false)
    r.onend = () => setListening(false)
    r.start()
    recognitionRef.current = r
    setListening(true)
  }, [onResult])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  return { listening, start, stop }
}

export function speak(text, langCode = 'en') {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.rate = 0.85
  utter.pitch = 1
  const langMap = { ta: 'ta-IN', hi: 'hi-IN', te: 'te-IN', ml: 'ml-IN', kn: 'kn-IN', en: 'en-IN', mr: 'mr-IN', bn: 'bn-IN', gu: 'gu-IN' }
  utter.lang = langMap[langCode] || 'en-IN'
  const voices = window.speechSynthesis.getVoices()
  const voice = voices.find(v => v.lang.startsWith(langMap[langCode]?.split('-')[0] || 'en'))
  if (voice) utter.voice = voice
  window.speechSynthesis.speak(utter)
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel()
}