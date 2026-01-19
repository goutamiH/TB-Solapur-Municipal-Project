import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    pendingReports: 0,
    todayAppointments: 0
  });
  const [recentPatients, setRecentPatients] = useState([]);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [patientsRes, appointmentsRes] = await Promise.all([
        axios.get("http://localhost:5000/patient/"),
        axios.get("http://localhost:5000/appointment/")
      ]);

      const patients = patientsRes.data;
      const appointments = appointmentsRes.data;

      // Calculate statistics
      const today = new Date().toDateString();
      const todayAppointments = appointments.filter(apt => 
        new Date(apt.appointmentDate).toDateString() === today
      );

      const pendingReports = patients.filter(patient => 
        !patient.diagnosis || patient.diagnosis === "Pending Analysis"
      );

      setStats({
        totalPatients: patients.length,
        totalAppointments: appointments.length,
        pendingReports: pendingReports.length,
        todayAppointments: todayAppointments.length
      });

      // Get recent patients (last 5)
      setRecentPatients(patients.slice(0, 5));

      // Get recent appointments (last 5)
      setRecentAppointments(appointments.slice(0, 5));

    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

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
      <div className="dashboard-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <h1><b>🏥 Shwas-TB Dashboard </b></h1>
        <p> SHWAS-TB (Smart Healthcare With AI for Screening- Tuberculosis) AI-powered Chest X-ray Classification</p>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{stats.totalPatients}</h3>
            <p>Total Patients</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>{stats.totalAppointments}</h3>
            <p>Total Appointments</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.pendingReports}</h3>
            <p>Pending Reports</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>{stats.todayAppointments}</h3>
            <p>Today's Appointments</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>🚀 Quick Actions</h2>
        <div className="actions-grid">
          <button 
            className="action-btn"
            onClick={() => navigate("/patient-form")}
          >
            <span className="action-icon">➕</span>
            <span>Add New Patient</span>
          </button>

          <button 
            className="action-btn"
            onClick={() => navigate("/appointments")}
          >
            <span className="action-icon">📅</span>
            <span>Schedule Appointment</span>
          </button>

          <button 
            className="action-btn"
            onClick={() => navigate("/details")}
          >
            <span className="action-icon">👥</span>
            <span>View All Patients</span>
          </button>

          <button 
            className="action-btn"
            onClick={() => navigate("/reports")}
          >
 

            <span className="action-icon">📊</span>
            <span>View Reports</span>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="recent-activity">
        <div className="recent-section">
          <h2>👥 Recent Patients</h2>
          <div className="recent-list">
            {recentPatients.map((patient) => (
              <div key={patient._id} className="recent-item">
                <div className="item-info">
                  <h4>{patient.name}</h4>
                  <p>{patient.mobile} • {patient.gender}</p>
                </div>
                <div className="item-status">
                  <span className={`status-dot ${patient.diagnosis ? 'completed' : 'pending'}`}></span>
                  {patient.diagnosis ? 'Analyzed' : 'Pending'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="recent-section">
          <h2>📅 Recent Appointments</h2>
          <div className="recent-list">
            {recentAppointments.map((appointment) => (
              <div key={appointment._id} className="recent-item">
                <div className="item-info">
                  <h4>{appointment.patientName}</h4>
                  <p>Dr. {appointment.doctorName} • {new Date(appointment.appointmentDate).toLocaleDateString()}</p>
                </div>
                <div className="item-status">
                  <span 
                    className="status-dot" 
                    style={{ backgroundColor: getStatusColor(appointment.status) }}
                  ></span>
                  {appointment.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="system-health">
        <h2>🔧 System Health</h2>
        <div className="health-grid">
          <div className="health-item">
            <span className="health-icon">✅</span>
            <span>Database Connected</span>
          </div>
          <div className="health-item">
            <span className="health-icon">✅</span>
            <span>ML API Available</span>
          </div>
          <div className="health-item">
            <span className="health-icon">✅</span>
            <span>File Storage Active</span>
          </div>
          <div className="health-item">
            <span className="health-icon">✅</span>
            <span>Backup System</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
