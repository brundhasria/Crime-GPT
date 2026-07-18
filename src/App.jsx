import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import IncidentForm from './pages/IncidentForm';
import ReportDisplay from './pages/ReportDisplay';
import CaseLog from './pages/CaseLog';
import './index.css';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/form" element={<IncidentForm />} />
              <Route path="/report" element={<ReportDisplay />} />
              <Route path="/case-log" element={<CaseLog />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
