const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dob: { type: Date, required: true },
  age: { type: Number, required: true },
  gender: { type: String, required: true },
  mobile: { type: String, required: true },
  dicomImage: { type: String, required: true }, // filename
  imageId: { type: mongoose.Schema.Types.ObjectId }, // GridFS file ID for MongoDB storage
  
  // Report and Analysis Data
  diagnosis: { type: String, default: "Pending Analysis" },
  confidence: { type: Number, default: 0 },
  mlAvailable: { type: Boolean, default: true },
  
  // Report Details
  report: {
    generatedAt: { type: Date, default: Date.now },
    reportId: { type: String },
    findings: { type: String, default: "" },
    recommendations: { type: String, default: "" },
    severity: { 
      type: String, 
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Low"
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed", "Reviewed"],
      default: "Pending"
    }
  },
  
  // Medical History
  medicalHistory: {
    previousDiagnoses: [{ type: String }],
    allergies: [{ type: String }],
    medications: [{ type: String }],
    familyHistory: { type: String, default: "" }
  },
  
  // Contact Information
  emergencyContact: {
    name: { type: String, default: "" },
    relationship: { type: String, default: "" },
    phone: { type: String, default: "" }
  },
  
  // System Fields
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastAnalysisDate: { type: Date },
  analysisCount: { type: Number, default: 0 }
});

// Update the updatedAt field before saving
patientSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for full patient name
patientSchema.virtual('fullName').get(function() {
  return this.name;
});

// Method to update report
patientSchema.methods.updateReport = function(reportData) {
  this.report = { ...this.report, ...reportData };
  this.lastAnalysisDate = new Date();
  this.analysisCount += 1;
  return this.save();
};

// Method to add medical history
patientSchema.methods.addMedicalHistory = function(historyData) {
  this.medicalHistory = { ...this.medicalHistory, ...historyData };
  return this.save();
};

module.exports = mongoose.model("Patient", patientSchema);