const express = require("express");
const User = require("../models/User");
const { authRequired, requireRole } = require("../middleware/authMiddleware");
const bcrypt = require("bcryptjs");

const router = express.Router();

router.use(authRequired);

// student self-profile
router.get("/me", requireRole("student"), (req, res) => {
  res.json(req.user.toSafeObject());
});

// admin: list all students
router.get("/", requireRole("admin"), async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).sort({ createdAt: -1 });
    res.json(students.map((student) => student.toSafeObject()));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch students", error: error.message });
  }
});

// admin: create student
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const { name, email, password, course } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "student",
      course: course || "",
    });

    res.status(201).json(user.toSafeObject());
  } catch (error) {
    res.status(500).json({ message: "Failed to create student", error: error.message });
  }
});

// admin: update student
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const { name, email, course, password } = req.body;
    const update = {};

    if (typeof name === "string" && name.trim()) update.name = name.trim();
    if (typeof course === "string") update.course = course;
    if (typeof email === "string" && email.trim()) {
      const normalized = email.toLowerCase();
      const existing = await User.findOne({
        email: normalized,
        _id: { $ne: req.params.id },
      });
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
      update.email = normalized;
    }

    if (typeof password === "string" && password.trim()) {
      update.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: "No valid updates provided" });
    }

    const updatedStudent = await User.findOneAndUpdate(
      { _id: req.params.id, role: "student" },
      update,
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(updatedStudent.toSafeObject());
  } catch (error) {
    res.status(400).json({ message: "Failed to update student", error: error.message });
  }
});

// admin: delete student
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const deletedStudent = await User.findOneAndDelete({
      _id: req.params.id,
      role: "student",
    });

    if (!deletedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete student", error: error.message });
  }
});

module.exports = router;
