const express = require("express");
const router = express.Router();
const Report = require("../models/Report");

// GET all reports
router.get("/", async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching reports", error: err.message });
  }
});

// GET report by ID
router.get("/:id", async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ msg: "Report not found" });
    res.json(report);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching report", error: err.message });
  }
});

module.exports = router;
