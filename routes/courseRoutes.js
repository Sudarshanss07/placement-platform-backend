const express = require("express");
const Course = require("../models/Course");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authRequired);

router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch courses", error: error.message });
  }
});

router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const { title, desc, keywords, youtubeLinks } = req.body;

    const course = new Course({
      title,
      desc,
      keywords: Array.isArray(keywords) ? keywords : [],
      youtubeLinks: Array.isArray(youtubeLinks) ? youtubeLinks : [],
      createdBy: req.user._id,
    });

    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ message: "Failed to create course", error: error.message });
  }
});

router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const updatedCourse = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(updatedCourse);
  } catch (error) {
    res.status(400).json({ message: "Failed to update course", error: error.message });
  }
});

router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const deletedCourse = await Course.findByIdAndDelete(req.params.id);

    if (!deletedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({ message: "Course deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete course", error: error.message });
  }
});

module.exports = router;
