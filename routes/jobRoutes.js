const express = require("express");
const Job = require("../models/Job");
const Application = require("../models/Application");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authRequired);

const EXTERNAL_JOBS_API = "https://remotive.com/api/remote-jobs?limit=20";
const INDIA_CITY_KEYWORDS = [
  "bengaluru",
  "bangalore",
  "hyderabad",
  "pune",
  "chennai",
  "mumbai",
  "delhi",
  "gurugram",
  "noida",
  "kochi",
];

const INDIA_IT_CURATED_JOBS = [
  {
    _id: "curated-in-1",
    title: "Software Engineer (Backend)",
    company: "TCS",
    location: "Bengaluru, India",
    type: "Full Time",
    url: "https://www.tcs.com/careers",
    skills: ["Node.js", "Java", "Microservices", "SQL"],
    source: "curated",
    external: true,
    createdAt: "2026-03-05T09:00:00.000Z",
  },
  {
    _id: "curated-in-2",
    title: "Associate Software Engineer",
    company: "Infosys",
    location: "Pune, India",
    type: "Full Time",
    url: "https://www.infosys.com/careers/apply.html",
    skills: ["Java", "Spring Boot", "REST APIs", "Git"],
    source: "curated",
    external: true,
    createdAt: "2026-03-04T09:00:00.000Z",
  },
  {
    _id: "curated-in-3",
    title: "Cloud Support Engineer",
    company: "Wipro",
    location: "Hyderabad, India",
    type: "Full Time",
    url: "https://careers.wipro.com",
    skills: ["AWS", "Linux", "Networking", "Python"],
    source: "curated",
    external: true,
    createdAt: "2026-03-03T09:00:00.000Z",
  },
  {
    _id: "curated-in-4",
    title: "Frontend Developer",
    company: "HCLTech",
    location: "Noida, India",
    type: "Full Time",
    url: "https://www.hcltech.com/careers",
    skills: ["React", "JavaScript", "TypeScript", "CSS"],
    source: "curated",
    external: true,
    createdAt: "2026-03-02T09:00:00.000Z",
  },
  {
    _id: "curated-in-5",
    title: "DevOps Engineer",
    company: "Tech Mahindra",
    location: "Chennai, India",
    type: "Full Time",
    url: "https://careers.techmahindra.com",
    skills: ["Docker", "Kubernetes", "CI/CD", "Azure"],
    source: "curated",
    external: true,
    createdAt: "2026-03-01T09:00:00.000Z",
  },
  {
    _id: "curated-in-6",
    title: "Data Analyst",
    company: "Accenture",
    location: "Gurugram, India",
    type: "Full Time",
    url: "https://www.accenture.com/in-en/careers",
    skills: ["SQL", "Python", "Power BI", "Statistics"],
    source: "curated",
    external: true,
    createdAt: "2026-02-28T09:00:00.000Z",
  },
  {
    _id: "curated-in-7",
    title: "SDE Intern",
    company: "Zoho",
    location: "Chennai, India",
    type: "Internship",
    url: "https://www.zoho.com/careers",
    skills: ["C++", "DSA", "Problem Solving"],
    source: "curated",
    external: true,
    createdAt: "2026-02-27T09:00:00.000Z",
  },
  {
    _id: "curated-in-8",
    title: "QA Automation Engineer",
    company: "Cognizant",
    location: "Kochi, India",
    type: "Full Time",
    url: "https://careers.cognizant.com/in/en",
    skills: ["Selenium", "Java", "API Testing", "TestNG"],
    source: "curated",
    external: true,
    createdAt: "2026-02-26T09:00:00.000Z",
  },
];

const normalizeExternalJobType = (value) => {
  const type = (value || "").toLowerCase();
  if (type.includes("intern")) return "Internship";
  if (type.includes("part")) return "Part Time";
  if (type.includes("remote")) return "Remote";
  return "Full Time";
};

const isAllowedIndianCity = (locationValue) => {
  const location = (locationValue || "").toLowerCase();
  return INDIA_CITY_KEYWORDS.some((keyword) => location.includes(keyword));
};

async function fetchExternalJobs() {
  if (typeof fetch !== "function") return [];

  try {
    const response = await fetch(EXTERNAL_JOBS_API);
    if (!response.ok) return [];

    const payload = await response.json();
    const jobs = Array.isArray(payload?.jobs) ? payload.jobs : [];
    const indiaJobs = jobs.filter((job) => isAllowedIndianCity(job?.candidate_required_location));

    return indiaJobs.map((job) => ({
      _id: `external-${job.id}`,
      title: job.title || "Untitled role",
      company: job.company_name || "Unknown company",
      location: job.candidate_required_location || "Remote",
      type: normalizeExternalJobType(job.job_type),
      url: job.url,
      skills: Array.isArray(job.tags) ? job.tags.slice(0, 8) : [],
      source: "online",
      external: true,
      createdAt: job.publication_date || new Date().toISOString(),
    }));
  } catch (error) {
    return [];
  }
}

// Get all jobs
router.get("/", async (req, res) => {
  try {
    const [localJobs, externalJobs] = await Promise.all([Job.find().sort({ createdAt: -1 }), fetchExternalJobs()]);

    const localMapped = localJobs
      .map((job) => ({
        ...job.toObject(),
        source: "platform",
        external: false,
      }))
      .filter((job) => isAllowedIndianCity(job.location));

    const curatedJobs = INDIA_IT_CURATED_JOBS.filter((job) => isAllowedIndianCity(job.location));
    const merged = [...localMapped, ...externalJobs, ...curatedJobs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    res.json(merged);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch jobs", error: error.message });
  }
});

// Apply to a job (student)
router.post("/:id/apply", requireRole("student"), async (req, res) => {
  try {
    const { resumeUrl, coverLetter } = req.body;
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const existing = await Application.findOne({ job: job._id, student: req.user._id });
    if (existing) {
      return res.status(400).json({ message: "You already applied to this job" });
    }

    const application = await Application.create({
      job: job._id,
      student: req.user._id,
      resumeUrl: resumeUrl || "",
      coverLetter: coverLetter || "",
    });

    const populated = await application.populate("job");
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: "Failed to apply to job", error: error.message });
  }
});

// Add a job
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const { title, company, location, type, url, skills } = req.body;
    const job = new Job({
      title,
      company,
      location,
      type,
      url,
      skills: Array.isArray(skills) ? skills : [],
    });
    await job.save();
    res.status(201).json(job);
  } catch (error) {
    res.status(400).json({ message: "Failed to create job", error: error.message });
  }
});

// Update a job
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(updatedJob);
  } catch (error) {
    res.status(400).json({ message: "Failed to update job", error: error.message });
  }
});

// Delete a job
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const deletedJob = await Job.findByIdAndDelete(req.params.id);

    if (!deletedJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json({ message: "Job deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete job", error: error.message });
  }
});

module.exports = router;
