import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Settings.css";

function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState({
    hospitalName: "Solapur Municipal Corporation Hospital",
    contactEmail: "admin@hospital.com",
    contactPhone: "+91 1234567890",
    address: "Solapur, Maharashtra, India",
    workingHours: "9:00 AM - 6:00 PM",
    emergencyContact: "+91 9876543210"
  });
  const [systemInfo, setSystemInfo] = useState({
    version: "1.0.0",
    lastBackup: "2024-01-15",
    databaseSize: "2.5 GB",
    totalPatients: 0,
    totalAppointments: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSystemInfo();
  }, []);

  const fetchSystemInfo = async () => {
    try {
      const [patientsRes, appointmentsRes] = await Promise.all([
        axios.get("http://localhost:5000/patient/"),
        axios.get("http://localhost:5000/appointment/")
      ]);
      
      setSystemInfo(prev => ({
        ...prev,
        totalPatients: patientsRes.data.length,
        totalAppointments: appointmentsRes.data.length
      }));
    } catch (err) {
      console.error("Error fetching system info:", err);
    }
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      // Simulate API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert("Settings saved successfully!");
    } catch (err) {
      alert("Error saving settings");
    } finally {
      setLoading(false);
    }
  };

  const performBackup = async () => {
    setLoading(true);
    try {
      // Simulate backup process
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert("Database backup completed successfully!");
      setSystemInfo(prev => ({
        ...prev,
        lastBackup: new Date().toISOString().split('T')[0]
      }));
    } catch (err) {
      alert("Error performing backup");
    } finally {
      setLoading(false);
    }
  };

  const clearCache = async () => {
    if (window.confirm("Are you sure you want to clear all cache?")) {
      setLoading(true);
      try {
        // Simulate cache clearing
        await new Promise(resolve => setTimeout(resolve, 1000));
        alert("Cache cleared successfully!");
      } catch (err) {
        alert("Error clearing cache");
      } finally {
        setLoading(false);
      }
    }
  };

  const exportData = async () => {
    setLoading(true);
    try {
      // Simulate data export
      await new Promise(resolve => setTimeout(resolve, 1500));
      alert("Data exported successfully!");
    } catch (err) {
      alert("Error exporting data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>⚙️ System Settings</h1>
        <p>Configure your healthcare management system</p>
      </div>

      <div className="settings-content">
        {/* Settings Tabs */}
        <div className="settings-tabs">
          <button
            className={`tab-btn ${activeTab === "general" ? "active" : ""}`}
            onClick={() => setActiveTab("general")}
          >
            🏥 General
          </button>
          <button
            className={`tab-btn ${activeTab === "system" ? "active" : ""}`}
            onClick={() => setActiveTab("system")}
          >
            🔧 System
          </button>
          <button
            className={`tab-btn ${activeTab === "security" ? "active" : ""}`}
            onClick={() => setActiveTab("security")}
          >
            🔒 Security
          </button>
          <button
            className={`tab-btn ${activeTab === "backup" ? "active" : ""}`}
            onClick={() => setActiveTab("backup")}
          >
            💾 Backup
          </button>
        </div>

        {/* Settings Panels */}
        <div className="settings-panel">
          {activeTab === "general" && (
            <div className="general-settings">
              <h2>🏥 Hospital Information</h2>
              <div className="settings-form">
                <div className="form-group">
                  <label>Hospital Name</label>
                  <input
                    type="text"
                    value={settings.hospitalName}
                    onChange={(e) => handleSettingChange("hospitalName", e.target.value)}
                    placeholder="Enter hospital name"
                  />
                </div>

                <div className="form-group">
                  <label>Contact Email</label>
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => handleSettingChange("contactEmail", e.target.value)}
                    placeholder="Enter contact email"
                  />
                </div>

                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    value={settings.contactPhone}
                    onChange={(e) => handleSettingChange("contactPhone", e.target.value)}
                    placeholder="Enter contact phone"
                  />
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    value={settings.address}
                    onChange={(e) => handleSettingChange("address", e.target.value)}
                    placeholder="Enter hospital address"
                    rows="3"
                  />
                </div>

                <div className="form-group">
                  <label>Working Hours</label>
                  <input
                    type="text"
                    value={settings.workingHours}
                    onChange={(e) => handleSettingChange("workingHours", e.target.value)}
                    placeholder="e.g., 9:00 AM - 6:00 PM"
                  />
                </div>

                <div className="form-group">
                  <label>Emergency Contact</label>
                  <input
                    type="tel"
                    value={settings.emergencyContact}
                    onChange={(e) => handleSettingChange("emergencyContact", e.target.value)}
                    placeholder="Enter emergency contact"
                  />
                </div>

                <button 
                  className="save-btn"
                  onClick={saveSettings}
                  disabled={loading}
                >
                  {loading ? "Saving..." : "💾 Save Settings"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "system" && (
            <div className="system-settings">
              <h2>🔧 System Information</h2>
              <div className="system-info-grid">
                <div className="info-card">
                  <h3>System Version</h3>
                  <p>{systemInfo.version}</p>
                </div>
                <div className="info-card">
                  <h3>Total Patients</h3>
                  <p>{systemInfo.totalPatients}</p>
                </div>
                <div className="info-card">
                  <h3>Total Appointments</h3>
                  <p>{systemInfo.totalAppointments}</p>
                </div>
                <div className="info-card">
                  <h3>Database Size</h3>
                  <p>{systemInfo.databaseSize}</p>
                </div>
                <div className="info-card">
                  <h3>Last Backup</h3>
                  <p>{systemInfo.lastBackup}</p>
                </div>
                <div className="info-card">
                  <h3>System Status</h3>
                  <p className="status-online">🟢 Online</p>
                </div>
              </div>

              <div className="system-actions">
                <button 
                  className="action-btn"
                  onClick={clearCache}
                  disabled={loading}
                >
                  🗑️ Clear Cache
                </button>
                <button 
                  className="action-btn"
                  onClick={exportData}
                  disabled={loading}
                >
                  📤 Export Data
                </button>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="security-settings">
              <h2>🔒 Security Settings</h2>
              <div className="security-options">
                <div className="security-item">
                  <div className="security-info">
                    <h3>Two-Factor Authentication</h3>
                    <p>Add an extra layer of security to your account</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="security-item">
                  <div className="security-info">
                    <h3>Session Timeout</h3>
                    <p>Automatically log out after inactivity</p>
                  </div>
                  <select className="timeout-select">
                    <option value="15">15 minutes</option>
                    <option value="30" selected>30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                  </select>
                </div>

                <div className="security-item">
                  <div className="security-info">
                    <h3>Password Policy</h3>
                    <p>Require strong passwords</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="security-item">
                  <div className="security-info">
                    <h3>Audit Logging</h3>
                    <p>Track all system activities</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === "backup" && (
            <div className="backup-settings">
              <h2>💾 Backup & Recovery</h2>
              <div className="backup-info">
                <div className="backup-status">
                  <h3>Last Backup</h3>
                  <p>{systemInfo.lastBackup}</p>
                </div>
                <div className="backup-status">
                  <h3>Backup Size</h3>
                  <p>{systemInfo.databaseSize}</p>
                </div>
              </div>

              <div className="backup-actions">
                <button 
                  className="backup-btn"
                  onClick={performBackup}
                  disabled={loading}
                >
                  {loading ? "🔄 Creating Backup..." : "💾 Create Backup"}
                </button>
                <button className="restore-btn">
                  📥 Restore from Backup
                </button>
              </div>

              <div className="backup-schedule">
                <h3>🕐 Automatic Backup Schedule</h3>
                <div className="schedule-options">
                  <label>
                    <input type="radio" name="schedule" value="daily" defaultChecked />
                    Daily
                  </label>
                  <label>
                    <input type="radio" name="schedule" value="weekly" />
                    Weekly
                  </label>
                  <label>
                    <input type="radio" name="schedule" value="monthly" />
                    Monthly
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;
