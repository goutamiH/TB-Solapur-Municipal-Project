// ReportPage.js
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import axios from "axios";
import "./ReportPage.css";

function ReportPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        // If we have patientId from navigation state, fetch from backend
        if (location.state?.patientId) {
          const response = await axios.get(`http://localhost:5000/patient/${location.state.patientId}`);
          setPatientData(response.data);
        } else {
          // Fallback to navigation state data
          setPatientData(location.state);
        }
      } catch (error) {
        console.error("Error fetching patient data:", error);
        setError("Error fetching patient data");
        setPatientData(location.state); // Fallback
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [location.state]);

  if (loading) {
    return <div className="report-container">Loading...</div>;
  }

  if (!patientData) {
    return <div className="report-container"><h2>No report found. Please submit patient data first.</h2></div>;
  }

  if (error) {
    return <div className="report-container"><h2>Error: {error}</h2></div>;
  }

  const { name, diagnosis, confidence, mlAvailable } = patientData;

  const downloadReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Patient Report", 20, 20);
    doc.setFontSize(12);
    doc.text(`Patient Name: ${name}`, 20, 40);
    doc.text(`Diagnosis: ${diagnosis}`, 20, 50);
    doc.text(`Confidence: ${confidence}%`, 20, 60);
    
    if (mlAvailable === false) {
      doc.text("Note: AI analysis service was unavailable", 20, 80);
    }

    doc.save(`${name}_Report.pdf`);
  };

  return (
    <div className="report-container">
      <h2>📝 Patient Report</h2>
      <p><strong>Patient Name:</strong> {name}</p>
      <p><strong>Diagnosis:</strong> {diagnosis}</p>
      <p><strong>Confidence:</strong> {confidence}%</p>
      
      {mlAvailable === false && (
        <div className="warning-message">
          ⚠️ <strong>Note:</strong> The AI analysis service was unavailable when this report was generated. 
          The diagnosis will be updated when the service is back online.
        </div>
      )}

      <button onClick={downloadReport}>⬇️ Download Report</button>
      <button onClick={() => navigate("/")}>🔙 Back to Home</button>
    </div>
  );
}

export default ReportPage;
