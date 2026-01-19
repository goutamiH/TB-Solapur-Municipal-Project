const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");

// GET → Fetch all appointments
router.get("/", async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patientId", "name mobile")
      .sort({ appointmentDate: 1, appointmentTime: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching appointments", error: err.message });
  }
});

// GET → Fetch single appointment by ID
router.get("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patientId", "name mobile age gender");
    if (!appointment) {
      return res.status(404).json({ msg: "Appointment not found" });
    }
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching appointment", error: err.message });
  }
});

// POST → Create new appointment
router.post("/", async (req, res) => {
  const {
    patientId,
    patientName,
    doctorName,
    doctorSpecialization,
    appointmentDate,
    appointmentTime,
    appointmentType,
    notes,
    symptoms
  } = req.body;

  try {
    // Check if patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ msg: "Patient not found" });
    }

    // Check for time slot conflicts
    const existingAppointment = await Appointment.findOne({
      doctorName,
      appointmentDate,
      appointmentTime,
      status: { $nin: ["Cancelled", "No-show"] }
    });

    if (existingAppointment) {
      return res.status(400).json({ msg: "This time slot is already booked" });
    }

    const appointment = new Appointment({
      patientId,
      patientName,
      doctorName,
      doctorSpecialization,
      appointmentDate,
      appointmentTime,
      appointmentType,
      notes,
      symptoms
    });

    await appointment.save();
    res.json({ msg: "Appointment created successfully", appointment });
  } catch (err) {
    res.status(500).json({ msg: "Error creating appointment", error: err.message });
  }
});

// PUT → Update appointment
router.put("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!appointment) {
      return res.status(404).json({ msg: "Appointment not found" });
    }
    res.json({ msg: "Appointment updated successfully", appointment });
  } catch (err) {
    res.status(500).json({ msg: "Error updating appointment", error: err.message });
  }
});

// DELETE → Delete appointment
router.delete("/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ msg: "Appointment not found" });
    }
    res.json({ msg: "Appointment deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Error deleting appointment", error: err.message });
  }
});

// GET → Fetch appointments by date
router.get("/date/:date", async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const appointments = await Appointment.find({
      appointmentDate: {
        $gte: date,
        $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000)
      }
    }).populate("patientId", "name mobile");
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching appointments", error: err.message });
  }
});

// GET → Fetch appointments by doctor
router.get("/doctor/:doctorName", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorName: req.params.doctorName
    }).populate("patientId", "name mobile");
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching appointments", error: err.message });
  }
});

// PUT → Update appointment status
router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!appointment) {
      return res.status(404).json({ msg: "Appointment not found" });
    }
    res.json({ msg: "Appointment status updated", appointment });
  } catch (err) {
    res.status(500).json({ msg: "Error updating appointment status", error: err.message });
  }
});

module.exports = router;
