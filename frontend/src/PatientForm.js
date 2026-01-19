// PatientForm.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./PatientForm.css";

function PatientForm() {
  const [form, setForm] = useState({
    name: "",
    dob: "",
    age: "",
    gender: "",
    mobile: "",
    dicomFile: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (name === "dob") {
      const birthDate = new Date(value);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setForm({ ...form, dob: value, age });
    } else if (type === "file") {
      setForm({ ...form, dicomFile: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("dob", form.dob);
      formData.append("age", form.age);
      formData.append("gender", form.gender);
      formData.append("mobile", form.mobile);
      formData.append("dicomImage", form.dicomFile);

      // Send to backend
      const response = await axios.post("http://localhost:5000/patient/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 30000, // 30 second timeout
      });

      const { prediction, confidence, patient, mlAvailable } = response.data;

      // Show warning if ML API is not available
      if (!mlAvailable) {
        alert("⚠ Patient data saved successfully! However, the AI analysis service is currently unavailable. The diagnosis will be updated when the service is back online.");
      }

      // Navigate to report page with real data
      navigate("/report", {
        state: {
          patientName: form.name,
          diagnosis: prediction,
          confidence: (confidence * 100).toFixed(2),
          patientId: patient._id, // Store patient ID for future reference
          mlAvailable: mlAvailable,
        },
      });
    } catch (error) {
      console.error("Error submitting patient data:", error);
      if (error.code === 'ECONNABORTED') {
        setError("Request timed out. Please try again.");
      } else if (error.response) {
        setError(`Server error: ${error.response.data.msg || 'Unknown error'}`);
      } else {
        setError("Error submitting patient data. Please check your connection and try again.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2>Add Patient Details</h2>
      {error && <div className="error-message">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Patient Name" name="name" onChange={handleChange} required />
        <input type="date" name="dob" onChange={handleChange} required />
        <input type="number" placeholder="Age" name="age" value={form.age} readOnly />

        <div className="gender-group">
          <label><input type="radio" name="gender" value="Male" onChange={handleChange} required /> Male</label>
          <label><input type="radio" name="gender" value="Female" onChange={handleChange} required /> Female</label>
          <label><input type="radio" name="gender" value="Other" onChange={handleChange} required /> Other</label>
        </div>

        <input type="text" placeholder="Mobile Number" name="mobile" onChange={handleChange} required />
        <input type="file" name="dicomImage" accept=".dcm,.png,.jpg,.jpeg" onChange={handleChange} required />

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
}

export default PatientForm;