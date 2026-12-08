import { formatDate } from '../utils/helpers';

const STATUS_CONFIG = {
  Booked: { label: 'Booked', color: '#15803d', bg: '#ecfdf5' },
  Cancelled: { label: 'Cancelled', color: '#dc2626', bg: '#fef2f2' },
  Completed: { label: 'Completed', color: '#0369a1', bg: '#eff6ff' },
  Pending: { label: 'Pending', color: '#b45309', bg: '#fffbeb' },
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const isBooked = status === 'Booked';

  return (
    <div className="card">
      <div className="card-header">
        <div className="meta-row">
          <span className="label">Appointment No.</span>
          <span className="value appointment-no">#{appointmentNo}</span>
        </div>
        <div className="meta-row">
          <span className="label">Doctor</span>
          <span className="value">{doctorName}</span>
        </div>
        <div className="meta-row">
          <span className="label">Date</span>
          <span className="value">{formatDate(date)}</span>
        </div>
        <div className="meta-row">
          <span className="label">Time Slot</span>
          <span className="value">{timeSlot}</span>
        </div>
        <div className="meta-row">
          <span className="label">Visit Type</span>
          <span className="value">{visitType}</span>
        </div>
        <div className="meta-row">
          <span className="label">Fee</span>
          <span className="value">₹{fee}</span>
        </div>
        <div className="meta-row">
          <span className="label">Status</span>
          <span className={`badge ${config.color === '#15803d' ? 'bg-green' : config.color === '#dc2626' ? 'bg-red' : config.color === '#0369a1' ? 'bg-blue' : 'bg-orange'}`}>
            {config.label}
          </span>
        </div>
      </div>

      {visitType === 'Video' && (
        <div className="video-section">
          <label className="video-label">Video Consultation</label>
          <video
            className="video"
            controls
            poster="https://via.placeholder.com/640x360/0f766e/ffffff?text=Video+Consultation"
          >
            <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
            Your browser does not support the video tag. Join link will be shared before the appointment.
          </video>
        </div>
      )}

      <div className="card-footer">
        {isBooked && onCancel ? (
          <button className="btn btn-danger" onClick={onCancel}>
            Cancel Appointment
          </button>
        ) : (
          <span className="chip chip-muted">{isBooked ? 'Booked' : status === 'Cancelled' ? 'Cancelled' : 'Completed'}</span>
        )}
      </div>
    </div>
  );
}