const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const adminRoutes = require("./routes/admin");
const technicianRoutes = require("./routes/technician");
const patientRoutes = require("./routes/patient");
const reportRoutes = require("./routes/report");
const appointmentRoutes = require("./routes/appointment");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// MongoDB connection with error handling
mongoose.connect("mongodb://127.0.0.1:27017/healthcare")
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    console.error("Error details:", {
      code: err.code,
      codeName: err.codeName,
      errmsg: err.errmsg
    });
    // Don't exit - let the server start, but operations will fail gracefully
  });

// Handle MongoDB connection events
mongoose.connection.on("error", (err) => {
  console.error("MongoDB connection error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected");
});

app.use("/admin", adminRoutes);
app.use("/technician", technicianRoutes);
app.use("/patient", patientRoutes);
app.use("/report", reportRoutes);
app.use("/appointment", appointmentRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));
