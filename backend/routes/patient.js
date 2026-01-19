const express = require("express");
const router = express.Router();
const multer = require("multer");
const mongoose = require("mongoose");
const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");
const Patient = require("../models/Patient");

// GridFS setup for storing images in MongoDB
const conn = mongoose.connection;
let gfs;
conn.once("open", () => {
  gfs = new mongoose.mongo.GridFSBucket(conn.db, {
    bucketName: "uploads"
  });
});

// Multer config for memory storage (to process before saving to GridFS)
const upload = multer({ storage: multer.memoryStorage() });

// POST → Save patient & get ML prediction
router.post("/", upload.single("dicomImage"), async (req, res) => {
  const { name, dob, age, gender, mobile } = req.body;

  if (!req.file) {
    return res.status(400).json({ msg: "No file uploaded" });
  }

  try {
    // Save image to GridFS (MongoDB)
    const filename = Date.now() + "_" + req.file.originalname;
    const uploadStream = gfs.openUploadStream(filename);
    
    // Handle upload stream errors
    uploadStream.on("error", (err) => {
      console.error("GridFS upload error:", err);
      if (!res.headersSent) {
        res.status(500).json({ 
          msg: "File upload failed", 
          error: err.message,
          code: err.code,
          codeName: err.codeName
        });
      }
    });
    
    uploadStream.end(req.file.buffer);
    
    uploadStream.on("finish", async () => {
      try {
        // Create report ID
        const reportId = `RPT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Save patient data to MongoDB with enhanced report structure
        const patient = new Patient({
          name,
          dob,
          age,
          gender,
          mobile,
          dicomImage: filename, // Store filename reference
          imageId: uploadStream.id, // Store GridFS file ID
          report: {
            reportId: reportId,
            generatedAt: new Date(),
            status: "Pending"
          }
        });
        await patient.save();

        // Try to call ML API, but don't fail if it's not available
        let prediction = "Pending Analysis";
        let confidence = 0;
        let mlAvailable = false;

        try {
          const form = new FormData();
          form.append("file", req.file.buffer, {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
          });

          const mlRes = await axios.post("http://127.0.0.1:8000/predict/", form, {
            headers: form.getHeaders(),
            timeout: 10000, // 10 second timeout
          });

          const { class: mlPrediction, confidence: mlConfidence } = mlRes.data;
          prediction = mlPrediction;
          confidence = mlConfidence;
          mlAvailable = true;

          console.log("ML API response:", { prediction, confidence });
        } catch (mlError) {
          console.log("ML API not available or error:", mlError.message);
          // Use default values if ML API fails
          prediction = "Analysis Pending - ML Service Unavailable";
          confidence = 0;
          mlAvailable = false;
        }

        // Update patient record with prediction and enhanced report data
        patient.diagnosis = prediction;
        patient.confidence = confidence;
        patient.mlAvailable = mlAvailable;
        patient.lastAnalysisDate = new Date();
        patient.analysisCount = 1;
        
        // Update report with findings
        patient.report.findings = prediction;
        patient.report.status = mlAvailable ? "Completed" : "Pending";
        patient.report.generatedAt = new Date();
        
        // Set severity based on confidence
        if (confidence >= 80) {
          patient.report.severity = "High";
        } else if (confidence >= 60) {
          patient.report.severity = "Medium";
        } else {
          patient.report.severity = "Low";
        }
        
        await patient.save();

        res.json({ 
          prediction, 
          confidence, 
          patient,
          mlAvailable: mlAvailable,
          reportId: reportId
        });
      } catch (err) {
        console.error("Error saving patient:", err);
        res.status(500).json({ msg: "Server error", error: err.message });
      }
    });
  } catch (err) {
    console.error("Error uploading file:", err);
    res.status(500).json({ msg: "File upload error", error: err.message });
  }
});

// GET → fetch all patients
router.get("/", async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching patients", error: err.message });
  }
});

// GET → fetch single patient by ID
router.get("/:id", async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ msg: "Patient not found" });
    }
    res.json(patient);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching patient", error: err.message });
  }
});

// GET → fetch patient image from GridFS
router.get("/image/:filename", async (req, res) => {
  try {
    const filename = req.params.filename;
    const downloadStream = gfs.openDownloadStreamByName(filename);
``    
    // Handle download stream errors
    downloadStream.on("error", (err) => {
      console.error("GridFS download error:", err);
      if (!res.headersSent) {
        res.status(404).json({ msg: "Image not found", error: err.message });
      }
    });
    
    downloadStream.pipe(res);
  } catch (err) {
    if (!res.headersSent) {
      res.status(404).json({ msg: "Image not found", error: err.message });
    }
  }
});

// PUT → Update patient report
router.put("/:id/report", async (req, res) => {
  try {
    const { findings, recommendations, severity, status } = req.body;
    const patient = await Patient.findById(req.params.id);
    
    if (!patient) {
      return res.status(404).json({ msg: "Patient not found" });
    }

    // Update report data
    patient.report.findings = findings || patient.report.findings;
    patient.report.recommendations = recommendations || patient.report.recommendations;
    patient.report.severity = severity || patient.report.severity;
    patient.report.status = status || patient.report.status;
    patient.report.generatedAt = new Date();

    await patient.save();
    res.json({ msg: "Report updated successfully", patient });
  } catch (err) {
    res.status(500).json({ msg: "Error updating report", error: err.message });
  }
});

// PUT → Update patient medical history
router.put("/:id/medical-history", async (req, res) => {
  try {
    const { previousDiagnoses, allergies, medications, familyHistory } = req.body;
    const patient = await Patient.findById(req.params.id);
    
    if (!patient) {
      return res.status(404).json({ msg: "Patient not found" });
    }

    // Update medical history
    if (previousDiagnoses) patient.medicalHistory.previousDiagnoses = previousDiagnoses;
    if (allergies) patient.medicalHistory.allergies = allergies;
    if (medications) patient.medicalHistory.medications = medications;
    if (familyHistory) patient.medicalHistory.familyHistory = familyHistory;

    await patient.save();
    res.json({ msg: "Medical history updated successfully", patient });
  } catch (err) {
    res.status(500).json({ msg: "Error updating medical history", error: err.message });
  }
});

module.exports = router;