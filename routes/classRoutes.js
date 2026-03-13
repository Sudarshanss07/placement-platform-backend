const router = require("express").Router();
const LiveClass = require("../models/LiveClass");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

router.use(authRequired);

// get classes
router.get("/", async (req, res) => {
  try {
    const classes = await LiveClass.find();
    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch classes", error: error.message });
  }
});

// add class
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const newClass = new LiveClass(req.body);
    await newClass.save();
    res.status(201).json(newClass);
  } catch (error) {
    res.status(400).json({ message: "Failed to create class", error: error.message });
  }
});

// update class
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const updatedClass = await LiveClass.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedClass) {
      return res.status(404).json({ message: "Class not found" });
    }

    res.json(updatedClass);
  } catch (error) {
    res.status(400).json({ message: "Failed to update class", error: error.message });
  }
});

// delete class
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const deletedClass = await LiveClass.findByIdAndDelete(req.params.id);

    if (!deletedClass) {
      return res.status(404).json({ message: "Class not found" });
    }

    res.json({ message: "Class deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete class", error: error.message });
  }
});

module.exports = router;
