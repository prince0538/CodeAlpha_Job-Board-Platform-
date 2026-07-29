const applicationModel = require("../models/application");
const candidateModel = require("../models/candidate");
const jobModel = require("../models/job");
const employerModel = require("../models/employer");
const cloudinary = require("../middlewares/cloudinary");
const fs = require("fs");
const path = require("path");

const normalizeSkills = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => item.toString().trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const applyForJob = async (req, res) => {
  try {
    const { jobId, skills, experience } = req.body;

    let candidate = await candidateModel.findOne({ user: req.user._id });

    if (!candidate) {
      candidate = await candidateModel.create({ user: req.user._id });
    }

    if (skills !== undefined) {
      candidate.skills = normalizeSkills(skills);
    }

    if (experience !== undefined) {
      candidate.experience = experience;
    }

    await candidate.save();

    const job = await jobModel.findById(jobId);
    if (!job) {
      return res.status(404).json({
        status: "error",
        message: "Job not found",
      });
    }

    const existingApplication = await applicationModel.findOne({
      candidate: candidate._id,
      job: jobId,
    });

    if (existingApplication) {
      return res.status(400).json({
        status: "error",
        message: "You have already applied for this job",
      });
    }

    let resumeUrl = null;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "job-board/resumes",
        resource_type: "raw",
      });

      resumeUrl = result.secure_url;

      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }

    const application = new applicationModel({
      candidate: candidate._id,
      job: jobId,
      resume: resumeUrl,
      coverLetter: req.body.coverLetter,
      status: "Pending",
    });

    await application.save();

    res.status(201).json({
      status: "success",
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong" + error.message,
    });
  }
};

const getMyApplications = async (req, res) => {
  try {
    let candidate = await candidateModel.findOne({ user: req.user._id });

    if (!candidate) {
      candidate = await candidateModel.findOne({ user: req.user._id });
    }

    const applications = await applicationModel
      .find({ candidate: candidate._id })
      .populate("job")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      message: "Applications retrieved successfully",
      applications,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong" + error.message,
    });
  }
};

const getApplicants = async (req, res) => {
  try {
    const employer = await employerModel.findOne({ userId: req.user._id });

    const job = await jobModel.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        status: "error",
        message: "Job not found",
      });
    }

    if (!employer || !job.employer.equals(employer._id)) {
      return res.status(403).json({
        status: "error",
        message: "You are not authorized to view these applications",
      });
    }

    const applications = await applicationModel
      .find({
        job: req.params.jobId,
      })
      .populate({
        path: "candidate",
        populate: {
          path: "user",
          select: "fullName email",
        },
      });

    res.status(200).json({
      status: "success",
      message: "Applications retrieved successfully",
      applications,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong" + error.message,
    });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const application = await applicationModel
      .findById(req.params.id)
      .populate("job");

    if (!application) {
      return res.status(404).json({
        status: "error",
        message: "Application not found",
      });
    }

    const employer = await employerModel.findOne({ userId: req.user._id });

    if (!employer || !application.job.employer.equals(employer._id)) {
      return res.status(403).json({
        status: "error",
        message: "You are not authorized to update this application",
      });
    }

    application.status = status;

    await application.save();
    res.status(200).json({
      status: "success",
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong" + error.message,
    });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getApplicants,
  updateApplicationStatus,
};
