const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    website: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    industry: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    logoUrl: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", companySchema);
