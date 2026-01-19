import { useNavigate } from "react-router-dom";
import React, { useState } from "react";
import axios from "axios";
import "./AdminLogin.css";

function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); 

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await axios.post("http://localhost:5000/admin/login", {
        username,
        password,
      });
      setMessage(res.data.msg);
      localStorage.setItem("adminLoggedIn", true);
      setTimeout(() => {
        navigate("/register-technician");
      }, 1500);
    } catch (err) {
      setMessage(err.response?.data?.msg || "Login error");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    setMessage("");

    try {
      const res = await axios.post("http://localhost:5000/admin/register", {
        username,
        password,
      });
      setMessage(res.data.msg);
    } catch (err) {
      setMessage(err.response?.data?.msg || "Registration error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <h2>👨‍💼 Admin Login</h2>
          <p>Access the healthcare management system</p>
        </div>
        
        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button 
            type="submit" 
            className="login-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
          
          <button 
            type="button" 
            onClick={handleRegister} 
            className="register-btn"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register Admin"}
          </button>
        </form>
        
        {message && (
          <div className={`message ${message.includes('success') || message.includes('Success') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminLogin;
