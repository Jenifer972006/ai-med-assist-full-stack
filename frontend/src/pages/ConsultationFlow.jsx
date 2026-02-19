import { useSessionStore } from '../store'
import PatientForm from '../components/patient/PatientForm'
import CommunicationPage from '../components/communication/CommunicationPage'
import MedicalDetailsForm from '../components/patient/MedicalDetailPage'
import ReportPage from '../components/report/ReprtPage'

export default function ConsultationFlow() {
  const { step, setStep, currentPatient, resetSession } = useSessionStore()

  return (
    <div>
      {step === 1 && <PatientForm />}
      {step === 2 && currentPatient && <CommunicationPage />}
      {step === 3 && currentPatient && <MedicalDetailsForm />}
      {step === 4 && currentPatient && <ReportPage />}

      {step > 1 && (
        <div className="flex gap-3 mt-6 pt-4 border-t border-slate-200">
          <button className="btn btn-outline" onClick={() => setStep(step - 1)}>← Back</button>
          {step === 4 && (
            <button className="btn btn-secondary" onClick={resetSession}>➕ New Patient</button>
          )}
        </div>
      )}
    </div>
  )
}