import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore, useSessionStore } from '../../store'
import { STEPS } from '../../utils/constants'

export default function DashboardLayout() {
  const { doctor, logout } = useAuthStore()
  const { step } = useSessionStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navItems = [
    { to: '/dashboard', label: 'New Consultation', icon: '🩺', end: true },
    { to: '/dashboard/patients', label: 'My Patients', icon: '👥' },
    { to: '/dashboard/reports', label: 'Reports History', icon: '📋' },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="h-16 bg-gradient-to-r from-teal-800 via-teal-700 to-teal-600 flex items-center px-6 gap-4 shadow-md z-20 flex-shrink-0">
        <button className="text-white/70 hover:text-white text-xl" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-xl">🏥</div>
          <div>
            <h1 className="font-serif text-lg font-semibold text-white leading-none">MediCare Bridge</h1>
            <p className="text-teal-200 text-xs">AI Medical Assistant</p>
          </div>
        </div>

        {/* Stepper */}
        <div className="hidden md:flex items-center gap-0 mx-auto">
          {STEPS.map((s, i) => (
            <div key={s.num} className="flex items-center gap-0">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                  ${step === s.num ? 'bg-white text-teal-700 shadow-lg scale-110' : step > s.num ? 'bg-green-400 text-white' : 'bg-white/20 text-white/60'}`}>
                  {step > s.num ? '✓' : s.icon}
                </div>
                <span className={`text-xs mt-0.5 ${step === s.num ? 'text-white font-semibold' : 'text-teal-200'}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-12 h-0.5 mb-4 mx-1 ${step > s.num + 1 ? 'bg-green-400' : step === s.num + 1 ? 'bg-white/50' : 'bg-white/20'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full text-xs text-white">
            <div className="w-2 h-2 rounded-full bg-green-400 pulse-dot" />
            Offline Ready
          </div>
          <div className="text-white text-sm font-medium">Dr. {doctor?.name}</div>
          <button className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs transition-all" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-56 bg-white border-r border-slate-100 flex-shrink-0 flex flex-col slide-in">
            {/* Doctor card */}
            <div className="p-4 border-b border-slate-100">
              <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-xl p-3">
                <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-lg mb-2">
                  {doctor?.name?.[0]?.toUpperCase()}
                </div>
                <div className="font-semibold text-sm text-slate-800">Dr. {doctor?.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{doctor?.specialization}</div>
                <div className="text-xs text-slate-400 mt-0.5">{doctor?.hospital}</div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-3 space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">Navigation</div>
              {navItems.map(item => (
                <NavLink key={item.to} to={item.to} end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer no-underline
                    ${isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`
                  }>
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="p-3 border-t border-slate-100">
              <div className="text-xs text-slate-400 space-y-1 px-2">
                <div>🌐 9 Indian Languages</div>
                <div>🤟 Sign Language Support</div>
                <div>🔒 Data Encrypted</div>
                <div>📴 Works Offline</div>
              </div>
            </div>
          </aside>
        )}

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6 bg-teal-50/30">
          <div className="max-w-4xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}