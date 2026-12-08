import { useState } from 'react';

export default function DoctorPanelContent() {
  const [statusUpdateMessage, setStatusUpdateMessage] = useState('');

  const handleUpdateStatus = (e) => {
    e.preventDefault();
    setStatusUpdateMessage('Status update submitted (placeholder). Connect PATCH /appointments/:id/status to the backend.');
    setTimeout(() => setStatusUpdateMessage(''), 4000);
  };

  return (
    <section className="doctor-content">
      <h2>Appointment Status Update</h2>
      <p className="muted">
        Select an appointment and update its status. Backend endpoint to be wired:
        <code>PATCH /appointments/:id/status</code>.
      </p>

      <form onSubmit={handleUpdateStatus} className="form">
        <div className="field">
          <label className="field-label">Appointment ID</label>
          <input className="input" type="text" placeholder="e.g. APT-1001" required />
        </div>
        <div className="field">
          <label className="field-label">New Status</label>
          <select className="select" required>
            <option value="">Select status</option>
            <option value="Booked">Booked</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <button className="btn btn-primary" type="submit">
          Update Status
        </button>
      </form>

      {statusUpdateMessage && (
        <div className="alert alert-success">{statusUpdateMessage}</div>
      )}
    </section>
  );
}