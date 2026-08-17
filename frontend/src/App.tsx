import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ExplorePage } from './pages/ExplorePage'
import { HostelDetailPage } from './pages/HostelDetailPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { OwnerComplaintsPage } from './pages/OwnerComplaintsPage'
import { OwnerDashboardPage } from './pages/OwnerDashboardPage'
import { OwnerHostelsPage } from './pages/OwnerHostelsPage'
import { OwnerLeasesPage } from './pages/OwnerLeasesPage'
import { OwnerMessPage } from './pages/OwnerMessPage'
import { OwnerProfilePage } from './pages/OwnerProfilePage'
import { OwnerRoomsPage } from './pages/OwnerRoomsPage'
import { RegisterPage } from './pages/RegisterPage'
import { RenterComplaintsPage } from './pages/RenterComplaintsPage'
import { RenterDashboardPage } from './pages/RenterDashboardPage'
import { RenterLedgerPage } from './pages/RenterLedgerPage'
import { RenterMyStayPage } from './pages/RenterMyStayPage'
import { RenterProfilePage } from './pages/RenterProfilePage'
import { AboutPage } from './pages/AboutPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/hostels/:hostelId" element={<HostelDetailPage />} />

        <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
          <Route path="/owner" element={<Navigate to="/owner/dashboard" replace />} />
          <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
          <Route path="/owner/hostels" element={<OwnerHostelsPage />} />
          <Route path="/owner/rooms" element={<OwnerRoomsPage />} />
          <Route path="/owner/leases" element={<OwnerLeasesPage />} />
          <Route path="/owner/mess" element={<OwnerMessPage />} />
          <Route path="/owner/complaints" element={<OwnerComplaintsPage />} />
          <Route path="/owner/profile" element={<OwnerProfilePage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['renter']} />}>
          <Route path="/renter" element={<Navigate to="/renter/dashboard" replace />} />
          <Route path="/renter/dashboard" element={<RenterDashboardPage />} />
          <Route path="/renter/my-stay" element={<RenterMyStayPage />} />
          <Route path="/renter/complaints" element={<RenterComplaintsPage />} />
          <Route path="/renter/ledger" element={<RenterLedgerPage />} />
          <Route path="/renter/profile" element={<RenterProfilePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
