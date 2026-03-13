const express = require("express");
const Company = require("../models/Company");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authRequired);

// list companies (all roles)
router.get("/", async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch companies", error: error.message });
  }
});

// create company (admin)
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const { name, website, location, industry, description, logoUrl } = req.body;
    if (!name || !website) {
      return res.status(400).json({ message: "Name and website are required" });
    }

    const company = await Company.create({
      name,
      website,
      location: location || "",
      industry: industry || "",
      description: description || "",
      logoUrl: logoUrl || "",
    });
    res.status(201).json(company);
  } catch (error) {
    res.status(400).json({ message: "Failed to create company", error: error.message });
  }
});

// update company (admin)
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const updatedCompany = await Company.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedCompany) {
      return res.status(404).json({ message: "Company not found" });
    }
    res.json(updatedCompany);
  } catch (error) {
    res.status(400).json({ message: "Failed to update company", error: error.message });
  }
});

// delete company (admin)
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const deletedCompany = await Company.findByIdAndDelete(req.params.id);
    if (!deletedCompany) {
      return res.status(404).json({ message: "Company not found" });
    }
    res.json({ message: "Company deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete company", error: error.message });
  }
});

module.exports = router;
