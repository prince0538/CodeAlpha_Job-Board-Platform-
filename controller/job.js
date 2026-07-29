const jobModel = require("../models/job");
const employerModel = require("../models/employer");

const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      salary,
      location,
      employmentType,
      experienceLevel,
      skills,
      deadline,
    } = req.body;

    const employer = await employerModel.findOne({
      userId: req.user._id,
    });

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer not found",
      });
    }

    if (
      !title ||
      !description ||
      !salary ||
      !location ||
      !employmentType ||
      !experienceLevel ||
      !skills ||
      !deadline
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all the required fields",
      });
    }

    const job = new jobModel({
      employer: employer._id,
      title,
      description,
      salary,
      location,
      employmentType,
      experienceLevel,
      skills,
      deadline,
      status: "Open",
    });

    await job.save();

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      success: false,
      message: "Something went wrong" + error.message,
    });
  }
};

const getAllJobs = async (req, res) => {
  try {
    const {
      keyword,
      location,
      employmentType,
      experienceLevel,
      status,
      minSalary,
      maxSalary,
      page = 1,
      limit = 10,
      sort = "-createdAt",
    } = req.query;


    const filter = {};

    if (keyword) {
      filter.$or = [
        {
          title: {
            $regex: keyword,
            $options: "i",
          },
        },
        {
          description: {
            $regex: keyword,
            $options: "i",
          },
        },
      ];
    }

    if (location) {
      filter.location = {
        $regex: location,
        $options: "i",
      };
    }

    if (employmentType) {
      filter.employmentType = employmentType;
    }

    if (experienceLevel) {
      filter.experienceLevel = experienceLevel;
    }

    if (status) {
      filter.status = status;
    }

    
    if (minSalary || maxSalary) {
      filter.salary = {};

      if (minSalary) {
        filter.salary.$gte = Number(minSalary);
      }

      if (maxSalary) {
        filter.salary.$lte = Number(maxSalary);
      }
    }

    
    const skip = (page - 1) * limit;

    const jobs = await jobModel.find(filter)
      .populate("employer")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    const totalJobs = await jobModel.countDocuments(filter);

    res.status(200).json({
      success: true,
      totalJobs,
      currentPage: Number(page),
      totalPages: Math.ceil(totalJobs / limit),
      jobs,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

const getSingleJob = async (req, res) => {
  try {
    const job = await jobModel.findById(req.params.id).populate("employer");
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Job retrieved successfully",
      job,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      success: false,
      message: "Something went wrong" + error.message,
    });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await jobModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const employer = await employerModel.findOne({ userId: req.user._id });

    if (!employer || !job.employer.equals(employer._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this job",
      });
    }

    const updatedJob = await jobModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedJob) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      updatedJob,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      success: false,
      message: "Something went wrong" + error.message,
    });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await jobModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }
    const employer = await employerModel.findOne({ userId: req.user._id });
    if (!employer || !job.employer.equals(employer._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this job",
      });
    }
    await job.deleteOne();
    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      success: false,
      message: "Something went wrong" + error.message,
    });
  }
};

module.exports = {
  createJob,
  getAllJobs,
  getSingleJob,
  updateJob,
  deleteJob,
};
