import React, { useState, useEffect } from "react";
import axios from "axios";
import "./AppointmentManager.css";

function AppointmentManager() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [formData, setFormData] = useState({
    patientId: "",
    patientName: "",
    doctorName: "",
    doctorSpecialization: "",
    appointmentDate: "",
    appointmentTime: "",
    appointmentType: "Consultation",
    notes: "",
    symptoms: ""
  });

  const timeSlots = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:30 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
    "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM"
  ];

  const doctorSpecializations = [
    "Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology",
    "Oncology", "Psychiatry", "General Medicine", "Emergency Medicine"
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appointmentsRes, patientsRes] = await Promise.all([
        axios.get("http://localhost:5000/appointment/"),
        axios.get("http://localhost:5000/patient/")
      ]);
      setAppointments(appointmentsRes.data);
      setPatients(patientsRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-fill patient name when patient is selected
    if (name === "patientId") {
      const selectedPatient = patients.find(p => p._id === value);
      if (selectedPatient) {
        setFormData(prev => ({
          ...prev,
          patientName: selectedPatient.name
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/appointment/", formData);
      alert("Appointment scheduled successfully!");
      setShowForm(false);
      setFormData({
        patientId: "",
        patientName: "",
        doctorName: "",
        doctorSpecialization: "",
        appointmentDate: "",
        appointmentTime: "",
        appointmentType: "Consultation",
        notes: "",
        symptoms: ""
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.msg || "Error scheduling appointment");
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/appointment/${appointmentId}/status`, {
        status: newStatus
      });
      fetchData();
      alert("Appointment status updated successfully!");
    } catch (err) {
      alert("Error updating appointment status");
    }
  };

  const deleteAppointment = async (appointmentId) => {
    if (window.confirm("Are you sure you want to delete this appointment?")) {
      try {
        await axios.delete(`http://localhost:5000/appointment/${appointmentId}`);
        fetchData();
        alert("Appointment deleted successfully!");
      } catch (err) {
        alert("Error deleting appointment");
      }
    }
  };

  const filteredAppointments = selectedDate 
    ? appointments.filter(apt => new Date(apt.appointmentDate).toDateString() === new Date(selectedDate).toDateString())
    : appointments;

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed": return "#10b981";
      case "Confirmed": return "#3b82f6";
      case "Scheduled": return "#f59e0b";
      case "Cancelled": return "#ef4444";
      default: return "#6b7280";
    }
  };

  if (loading) {
    return (
      <div className="appointment-manager-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading appointments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="appointment-manager-container">
      <div className="appointment-header">
        <h1>📅 Appointment Management</h1>
        <button 
          className="add-appointment-btn"
          onClick={() => setShowForm(true)}
        >
          ➕ Schedule New Appointment
        </button>
      </div>

      {/* Appointment Form Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Schedule New Appointment</h2>
              <button 
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="appointment-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Patient *</label>
                  <select
                    name="patientId"
                    value={formData.patientId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map(patient => (
                      <option key={patient._id} value={patient._id}>
                        {patient.name} - {patient.mobile}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Doctor Name *</label>
                  <input
                    type="text"
                    name="doctorName"
                    value={formData.doctorName}
                    onChange={handleInputChange}
                    placeholder="Dr. John Doe"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Specialization *</label>
                  <select
                    name="doctorSpecialization"
                    value={formData.doctorSpecialization}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Specialization</option>
                    {doctorSpecializations.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Appointment Type</label>
                  <select
                    name="appointmentType"
                    value={formData.appointmentType}
                    onChange={handleInputChange}
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Routine Check">Routine Check</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    name="appointmentDate"
                    value={formData.appointmentDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Time *</label>
                  <select
                    name="appointmentTime"
                    value={formData.appointmentTime}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Time</option>
                    {timeSlots.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Symptoms/Notes</label>
                <textarea
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  placeholder="Patient symptoms or notes..."
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Schedule Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter Section */}
      <div className="filter-section">
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="date-filter"
        />
        <button 
          onClick={() => setSelectedDate("")}
          className="clear-filter-btn"
        >
          Clear Filter
        </button>
      </div>

      {/* Appointments List */}
      <div className="appointments-list">
        {filteredAppointments.length === 0 ? (
          <div className="no-appointments">
            <p>No appointments found for the selected criteria.</p>
          </div>
        ) : (
          filteredAppointments.map(appointment => (
            <div key={appointment._id} className="appointment-card">
              <div className="appointment-header-info">
                <h3>{appointment.patientName}</h3>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(appointment.status) }}
                >
                  {appointment.status}
                </span>
              </div>

              <div className="appointment-details">
                <div className="detail-row">
                  <span className="label">👨‍⚕️ Doctor:</span>
                  <span>Dr. {appointment.doctorName} ({appointment.doctorSpecialization})</span>
                </div>
                <div className="detail-row">
                  <span className="label">📅 Date:</span>
                  <span>{new Date(appointment.appointmentDate).toLocaleDateString()}</span>
                </div>
                <div className="detail-row">
                  <span className="label">🕐 Time:</span>
                  <span>{appointment.appointmentTime}</span>
                </div>
                <div className="detail-row">
                  <span className="label">🏥 Type:</span>
                  <span>{appointment.appointmentType}</span>
                </div>
                {appointment.symptoms && (
                  <div className="detail-row">
                    <span className="label">📝 Notes:</span>
                    <span>{appointment.symptoms}</span>
                  </div>
                )}
              </div>

              <div className="appointment-actions">
                <select
                  value={appointment.status}
                  onChange={(e) => updateAppointmentStatus(appointment._id, e.target.value)}
                  className="status-select"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="No-show">No-show</option>
                </select>

                <button
                  onClick={() => deleteAppointment(appointment._id)}
                  className="delete-btn"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AppointmentManager;
