import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import AchievementToast from './components/AchievementToast';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import TicketDetail from './pages/TicketDetail';
import Terminal from './pages/Terminal';
import Training from './pages/Training';
import TrainingModule from './pages/TrainingModule';
import InterviewPrep from './pages/InterviewPrep';
import NetworkLab from './pages/NetworkLab';
import Profile from './pages/Profile';

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-navy-950">
      <Sidebar />
      <div className="pl-60">
        <Header />
        <main className="pt-14 min-h-screen">
          {children}
        </main>
      </div>
      <AchievementToast />
    </div>
  );
}

function AppRoutes() {
  const { state } = useApp();
  const { user } = state;

  if (!user || !user.onboardingComplete) {
    return (
      <Routes>
        <Route path="*" element={<Onboarding />} />
      </Routes>
    );
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/tickets/:id" element={<TicketDetail />} />
        <Route path="/terminal" element={<Terminal />} />
        <Route path="/training" element={<Training />} />
        <Route path="/training/:id" element={<TrainingModule />} />
        <Route path="/interview" element={<InterviewPrep />} />
        <Route path="/lab" element={<NetworkLab />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
