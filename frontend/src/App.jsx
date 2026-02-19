import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuthStore } from './store'
import AuthPage from './pages/AuthPage'
import DashboardLayout from './components/layout/DashboardLayout'
import ConsultationFlow from './pages/ConsultationFlow'
import PatientsPage from './pages/PatientsPage'
import ReportHistoryPage from './pages/ReportsHistoryPage'
import { useEffect } from 'react'

function ProtectedRoute({ children }) {
  const { token } = useAuthStore()
  return token ? children : <Navigate to="/" replace />
}

export default function App() {
  const { token } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (token) {
      navigate('/dashboard')
    }
  }, [token, navigate])

  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<ConsultationFlow />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="reports" element={<ReportHistoryPage />} />
      </Route>
    </Routes>
  )
}