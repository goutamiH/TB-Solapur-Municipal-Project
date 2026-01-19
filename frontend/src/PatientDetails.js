import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./PatientDetails.css";

function PatientDetails() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/patient/");
      setPatients(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching patients:", err);
      setError("Failed to fetch patient data");
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.mobile.includes(searchTerm) ||
    patient.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleViewReport = (patient) => {
    navigate("/report", {
      state: {
        patientName: patient.name,
        diagnosis: patient.diagnosis || "Pending Analysis",
        confidence: patient.confidence || 0,
        patientId: patient._id,
        mlAvailable: patient.mlAvailable !== false,
        report: patient.report
      }
    });
  };

  if (loading) {
    return (
      <div className="patient-details-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading patient records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-details-container">
      <div className="patient-details-header">
        <h1>📋 Patient Records</h1>
        <p>Total Patients: {patients.length}</p>
      </div>

      <div className="search-section">
        <input
          type="text"
          placeholder="Search by name, mobile, or diagnosis..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <button onClick={fetchPatients} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {filteredPatients.length === 0 ? (
        <div className="no-patients">
          <p>No patients found matching your search criteria.</p>
        </div>
      ) : (
        <div className="patients-grid">
          {filteredPatients.map((patient) => (
            <div key={patient._id} className="patient-card">
              <div className="patient-header">
                <h3>{patient.name}</h3>
                <span className={`status-badge ${patient.diagnosis ? 'analyzed' : 'pending'}`}>
                  {patient.diagnosis ? '✅ Analyzed' : '⏳ Pending'}
                </span>
              </div>
              
              <div className="patient-info">
                <div className="info-row">
                  <span className="label">📅 DOB:</span>
                  <span>{formatDate(patient.dob)} ({calculateAge(patient.dob)} years)</span>
                </div>
                
                <div className="info-row">
                  <span className="label">👤 Gender:</span>
                  <span>{patient.gender}</span>
                </div>
                
                <div className="info-row">
                  <span className="label">📱 Mobile:</span>
                  <span>{patient.mobile}</span>
                </div>
                
                <div className="info-row">
                  <span className="label">📅 Created:</span>
                  <span>{formatDate(patient.createdAt)}</span>
                </div>
                
                {patient.diagnosis && (
                  <div className="info-row">
                    <span className="label">🔬 Diagnosis:</span>
                    <span className="diagnosis">{patient.diagnosis}</span>
                  </div>
                )}
                
                {patient.confidence && (
                  <div className="info-row">
                    <span className="label">📊 Confidence:</span>
                    <span className="confidence">{patient.confidence}%</span>
                  </div>
                )}
              </div>
              
              <div className="patient-actions">
                <button 
                  className="view-report-btn"
                  onClick={() => window.open(`http://localhost:5000/patient/image/${patient.dicomImage}`, '_blank')}
                >
                  🖼️ View Image
                </button>
                <button 
                  className="download-report-btn"
                  onClick={() => handleViewReport(patient)}
                >
                  📄 View Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PatientDetails;
