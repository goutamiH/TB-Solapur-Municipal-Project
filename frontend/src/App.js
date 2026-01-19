import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AdminLogin from "./AdminLogin";
import TechnicianRegister from "./TechnicianRegister";
import TechnicianLogin from "./TechnicianLogin";
import PatientForm from "./PatientForm";
import ReportPage from "./ReportPage";
import Navbar from "./Navbar";
import PatientDetails from "./PatientDetails";
import Dashboard from "./Dashboard";
import AppointmentManager from "./AppointmentManager";
import Settings from "./Settings";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <div className="main-content">
          <Routes>
            <Route path="/login" element={<AdminLogin />} />
            <Route path="/register-technician" element={<TechnicianRegister />} />
            <Route path="/technician-login" element={<TechnicianLogin />} />
            <Route path="/patient-form" element={<PatientForm />} />
            <Route path="/report" element={<ReportPage />} />
            <Route path="/details" element={<PatientDetails />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/appointments" element={<AppointmentManager />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/" element={<Dashboard />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
