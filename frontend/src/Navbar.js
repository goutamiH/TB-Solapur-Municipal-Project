// src/components/Navbar.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // Handles sidebar menu clicks
  const handleMenuClick = (option) => {
    switch (option) {
      case "details":
        navigate("/details");
        break;
      case "reports":
        navigate("/reports");
        break;
      case "dashboard":
        navigate("/dashboard");
        break;
      case "appointments":
        navigate("/appointments");
        break;
      case "settings":
        navigate("/settings");
        break;
      default:
        alert("Invalid option!");
    }
    setIsSidebarOpen(false); // auto-close sidebar
  };

  // Handles logout
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    sessionStorage.clear();
    navigate("/login", { replace: true }); // redirect to login
  };

  // Handles admin login
  const handleAdminLogin = () => {
    navigate("/login");
  };

  return (
    <>
      {/* Top Navbar */}
      <nav>
        {/* Left side: Hamburger + Logo + Title */}
        <div>
          <div
            onClick={() => setIsSidebarOpen(true)}
          >
            ☰
          </div>
          <Link to="/dashboard">
            <img
              src="/Solapur-Mahanagarpalika.jpg"
              alt="Healthcare Logo"
            />
            <span>
              Solapur Municipal Corporation
            </span>
          </Link>
        </div>

        {/* Right side: Admin Login + User + Logout */}
        <div>
          <button
            className="admin-login-btn"
            onClick={handleAdminLogin}
          >
            👨‍💼 Admin Login
          </button>
          
          <button
            onClick={handleLogout} className="admin-login-btn"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar Drawer */}
      <div
        className={`sidebar ${isSidebarOpen ? "open" : ""}`}
      >
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <button
            onClick={() => setIsSidebarOpen(false)}
          >
            ←
          </button>
          <h2>Menu</h2>
        </div>

        {/* Sidebar Links */}
        <div className="sidebar-links">
          <button
            onClick={() => handleMenuClick("dashboard")}
          >
            Dashboard
          </button>
          <button
            onClick={() => handleMenuClick("details")}
          >
            Patient Details
          </button>
          <button
            onClick={() => handleMenuClick("reports")}
          >
            Patient Reports
          </button>
          <button
            onClick={() => handleMenuClick("appointments")}
          >
            Appointments
          </button>
          <button
            onClick={() => handleMenuClick("settings")}
          >
            Settings
          </button>
        </div>
      </div>
    </>
  );
};

export default Navbar;