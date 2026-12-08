import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Lazy-loaded so it produces its own chunk in the production build
const DoctorPanelContent = React.lazy(() => import('./DoctorPanelContent'));

export default function DoctorPanel() {
  const { role } = useAuth();
  const navigate = useNavigate();

  // Restrict access to doctors only
  if (role !== 'doctor') {
    navigate('/', { replace: true });
    return null;
  }

  return (
    <div className="page">
      <nav className="navbar">
        <div className="navbar-inner">
          <a href="/" className="brand">
            Medi<span className="brand-accent">Slot</span> Clinic
          </a>
          <div className="navbar-user">
            <span className="user-badge">Doctor Panel</span>
          </div>
        </div>
      </nav>

      <div className="page-body">
        <section className="form-card">
          <h1>Doctor Panel</h1>
          <p>Manage appointments for your clinic schedule.</p>
          <Suspense fallback={<DoctorPanelLoading />}>
            <DoctorPanelContent />
          </Suspense>
        </section>
      </div>
    </div>
  );
}

function DoctorPanelLoading() {
  return (
    <div className="loader">
      <div className="spinner"></div>
      <p>Loading doctor panel...</p>
    </div>
  );
}