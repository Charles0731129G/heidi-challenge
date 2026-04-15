import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import { ReferralProvider } from '@/context/ReferralContext'
import { DemoSwitcher } from '@/components/layout/DemoSwitcher'
import { ResponsivePhoneWrapper } from '@/components/layout/IPhoneFrame'

// Pages
import DemoHub from '@/pages/DemoHub'
import PatientLanding from '@/pages/patient/PatientLanding'
import PatientBooking from '@/pages/patient/PatientBooking'
import PatientConfirmed from '@/pages/patient/PatientConfirmed'
import PatientIntake from '@/pages/patient/PatientIntake'
import ReferDashboard from '@/pages/refer/ReferDashboard'
import ReferNew from '@/pages/refer/ReferNew'
import ReferDetail from '@/pages/refer/ReferDetail'
import ReceiveInbox from '@/pages/receive/ReceiveInbox'
import ReceiveDetail from '@/pages/receive/ReceiveDetail'
import Rationale from '@/pages/Rationale'

function PatientLayout() {
  return (
    <ResponsivePhoneWrapper>
      <div className="page-enter-right">
        <Outlet />
      </div>
    </ResponsivePhoneWrapper>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ReferralProvider>
        <Routes>
          {/* Demo Hub */}
          <Route path="/" element={<DemoHub />} />
          <Route path="/rationale" element={<Rationale />} />

          {/* Patient flow — wrapped in iPhone frame on desktop */}
          <Route element={<PatientLayout />}>
            <Route path="/patient/:token" element={<PatientLanding />} />
            <Route path="/patient/:token/book" element={<PatientBooking />} />
            <Route path="/patient/:token/confirmed" element={<PatientConfirmed />} />
            <Route path="/patient/:token/intake" element={<PatientIntake />} />
          </Route>

          {/* Referring practitioner */}
          <Route path="/refer" element={<div className="page-fade-in"><ReferDashboard /></div>} />
          <Route path="/refer/new" element={<div className="page-fade-in"><ReferNew /></div>} />
          <Route path="/refer/:id" element={<div className="page-fade-in"><ReferDetail /></div>} />

          {/* Receiving practitioner */}
          <Route path="/receive" element={<div className="page-fade-in"><ReceiveInbox /></div>} />
          <Route path="/receive/:id" element={<div className="page-fade-in"><ReceiveDetail /></div>} />
        </Routes>

        {/* Floating persona switcher for demo */}
        <DemoSwitcher />
      </ReferralProvider>
    </BrowserRouter>
  )
}
