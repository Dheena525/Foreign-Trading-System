import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FXProvider, useFX } from './context/FXContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import TradePage from './pages/TradePage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import AnalyticsPage from './pages/AnalyticsPage';
import Sidebar from './components/Sidebar';
import TickerBar from './components/TickerBar';
import ToastContainer from './components/ToastContainer';

function AppContent() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return <AuthPage />;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'trade': return <TradePage />;
      case 'history': return <HistoryPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'profile': return <ProfilePage />;
      default: return <Dashboard />;
    }
  };

  return (
    <>
      <TickerBar />
      <div className="app-layout">
        <button
          className="mobile-menu-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle menu"
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>
        <Sidebar
          currentPage={currentPage}
          onNavigate={(page) => { setCurrentPage(page); setSidebarOpen(false); }}
          isOpen={sidebarOpen}
        />
        <main className="main-content">
          {renderPage()}
        </main>
      </div>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FXProvider>
          <AppContent />
        </FXProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
