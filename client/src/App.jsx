
import { Routes, Route, Navigate } from 'react-router-dom';
import ScrollManager from './components/ScrollManager';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import ScanPage from './pages/ScanPage';
import HelpPage from './pages/HelpPage';
import AwarenessPage from './pages/AwarenessPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import HistoryPage from './pages/HistoryPage';
import CommunityPage from './pages/CommunityPage';
import ReportFormPage from './pages/ReportFormPage';
import ReportDetailPage from './pages/ReportDetailPage';
import PublicProfilePage from './pages/PublicProfilePage';
import ModeratePage from './pages/ModeratePage';
import AboutPage from './pages/AboutPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <>
      <ScrollManager />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />

        {/* Existing scanner routes */}
        <Route path="/scan/:type" element={<ScanPage />} />

        {/* Redirect the UPI feature card to the working UPI checker */}
        <Route
          path="/upi"
          element={<Navigate to="/scan/upi" replace />}
        />

        <Route path="/help" element={<HelpPage />} />
        <Route path="/awareness" element={<AwarenessPage />} />

        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />

        <Route path="/community" element={<CommunityPage />} />
        <Route path="/community/:id" element={<ReportDetailPage />} />

        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <ReportFormPage />
            </ProtectedRoute>
          }
        />

        <Route path="/u/:username" element={<PublicProfilePage />} />

        <Route
          path="/moderate"
          element={
            <ProtectedRoute>
              <ModeratePage />
            </ProtectedRoute>
          }
        />

        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/contact" element={<ContactPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
