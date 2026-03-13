const express = require("express");
const Application = require("../models/Application");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authRequired);

// student: list my applications
router.get("/me", requireRole("student"), async (req, res) => {
  try {
    const apps = await Application.find({ student: req.user._id })
      .populate("job")
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch applications", error: error.message });
  }
});

// admin: list all applications (optional jobId filter)
router.get("/", requireRole("admin"), async (req, res) => {
  try {
    const { jobId } = req.query;
    const filter = jobId ? { job: jobId } : {};
    const apps = await Application.find(filter)
      .populate("job")
      .populate("student", "name email role course")
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch applications", error: error.message });
  }
});

// admin: update application status
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate("job")
      .populate("student", "name email role course");

    if (!updated) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Failed to update application", error: error.message });
  }
});

module.exports = router;
