import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layouts & Pages
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Overview from './pages/Overview';
import Categories from './pages/Categories';
import CardCatalog from './pages/CardCatalog';
import BundlesManagement from './pages/BundlesManagement';
import PurchasesDashboard from './pages/PurchasesDashboard';
import Questions from './pages/Questions';
import UserManagement from './pages/UserManagement';
import GameManagement from './pages/GameManagement';
import MasterDeck from './pages/MasterDeck';
import Notifications from './pages/Notifications';
import CardAnalytics from './pages/CardAnalytics';
import RelationshipDynamics from './pages/RelationshipDynamics';
import FunnelTracking from './pages/FunnelTracking';
import DropoffAnalysis from './pages/DropoffAnalysis';
import ABTesting from './pages/ABTesting';
import BehavioralScoring from './pages/BehavioralScoring';
import SmartDeckEngine from './pages/SmartDeckEngine';
import RiskDetection from './pages/RiskDetection';
import FeedbackSystem from './pages/FeedbackSystem';
import ContentVersioning from './pages/ContentVersioning';
import BusinessKPIs from './pages/BusinessKPIs';
import InsightDashboard from './pages/InsightDashboard';
import ActionLogs from './pages/ActionLogs';
import CoupleScreen from './pages/CoupleScreen';
import PlayerScreen from './pages/PlayerScreen';
import Settings from './pages/Settings';
import SoftLaunchDashboard from './pages/SoftLaunchDashboard';
import TeamManagement from './pages/TeamManagement';
import PlansManagement from './pages/PlansManagement';
import CouponsManagement from './pages/CouponsManagement';
import DeflectCards from './pages/DeflectCards';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Redirect if already logged in
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Overview />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="games" element={<GameManagement />} />
        <Route path="categories" element={<Categories />} />
        <Route path="cards" element={<CardCatalog />} />
        <Route path="deflect-cards" element={<DeflectCards />} />
        <Route path="bundles" element={<BundlesManagement />} />
        <Route path="purchases" element={<PurchasesDashboard />} />
        <Route path="plans" element={<PlansManagement />} />
        <Route path="coupons" element={<CouponsManagement />} />
        <Route path="card-analytics" element={<CardAnalytics />} />
        <Route path="relationship-dynamics" element={<RelationshipDynamics />} />
        <Route path="funnel-tracking" element={<FunnelTracking />} />
        <Route path="dropoff-analysis" element={<DropoffAnalysis />} />
        <Route path="ab-testing" element={<ABTesting />} />
        <Route path="questions" element={<Questions />} />
        <Route path="master-deck" element={<MasterDeck />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="intelligence/behavioral-scoring" element={<BehavioralScoring />} />
        <Route path="intelligence/smart-deck" element={<SmartDeckEngine />} />
        <Route path="intelligence/risk-detection" element={<RiskDetection />} />
        <Route path="intelligence/feedback" element={<FeedbackSystem />} />
        <Route path="intelligence/content-versioning" element={<ContentVersioning />} />
        <Route path="intelligence/kpis" element={<BusinessKPIs />} />
        <Route path="intelligence/insights" element={<InsightDashboard />} />
        <Route path="audit-logs" element={<ActionLogs />} />
        <Route path="couple/:roomId" element={<CoupleScreen />} />
        <Route path="player/:userId" element={<PlayerScreen />} />
        <Route path="soft-launch" element={<SoftLaunchDashboard />} />
        <Route path="settings" element={<Settings />} />
        <Route path="team" element={<TeamManagement />} />
      </Route>
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <AppRoutes />
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'rgba(15, 23, 42, 0.7)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                borderRadius: '16px',
                padding: '12px 20px',
                fontWeight: '500',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: 'rgba(16, 185, 129, 0.2)',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: 'rgba(239, 68, 68, 0.2)',
                },
              },
            }}
          />
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
