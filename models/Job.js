const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    type: { type: String, default: "Full Time", trim: true },
    url: { type: String, required: true, trim: true },
    skills: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
