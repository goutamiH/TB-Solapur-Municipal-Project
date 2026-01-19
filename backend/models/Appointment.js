const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  doctorName: {
    type: String,
    required: true
  },
  doctorSpecialization: {
    type: String,
    required: true
  },
  appointmentDate: {
    type: Date,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  appointmentType: {
    type: String,
    enum: ["Consultation", "Follow-up", "Emergency", "Routine Check"],
    default: "Consultation"
  },
  status: {
    type: String,
    enum: ["Scheduled", "Confirmed", "Completed", "Cancelled", "No-show"],
    default: "Scheduled"
  },
  notes: {
    type: String,
    default: ""
  },
  symptoms: {
    type: String,
    default: ""
  },
  diagnosis: {
    type: String,
    default: ""
  },
  prescription: {
    type: String,
    default: ""
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
appointmentSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Appointment", appointmentSchema);
