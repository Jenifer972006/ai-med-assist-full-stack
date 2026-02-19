import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      doctor: null,
      token: null,
      setAuth: (doctor, token) => set({ doctor, token }),
      logout: () => set({ doctor: null, token: null }),
    }),
    { name: 'medicare-auth' }
  )
)

export const useSessionStore = create((set) => ({
  currentPatient: null,
  currentVitals: null,
  currentReport: null,
  messages: [],
  step: 1,

  setPatient: (patient) => set({ currentPatient: patient, step: 2 }),
  setVitals: (vitals) => set({ currentVitals: vitals }),
  setReport: (report) => set({ currentReport: report, step: 4 }),
  setStep: (step) => set({ step }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setMessages: (messages) => set({ messages }),
  resetSession: () => set({ currentPatient: null, currentVitals: null, currentReport: null, messages: [], step: 1 }),
}))