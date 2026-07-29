const employerModel = require("../models/employer");

const createEmployerProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      companyName,
      companyEmail,
      website,
      industry,
      location,
      description,
    } = req.body;

    const existingProfile = await employerModel.findOne({ userId });

    if (existingProfile) {
      return res.status(400).json({
        status: "error",
        message: "Employer profile already exists",
      });
    }

    if (
      !userId ||
      !companyName ||
      !companyEmail ||
      !website ||
      !industry ||
      !location ||
      !description
    ) {
      return res.status(400).json({
        status: "error",
        message: "Please fill in all the required fields",
      });
    }

    const employerProfile = new employerModel({
      userId,
      companyName,
      companyEmail,
      website,
      industry,
      location,
      description,
    });

    await employerProfile.save();

    res.status(201).json({
      status: "success",
      message: "Employer profile created successfully",
      employerProfile,
    });
  } catch (error) {
    console.log(error.message)
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

const getEmployerProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const userProfile = await employerModel.findOne({ userId });

    if (!userProfile) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "User profile retrieved successfully",
      userProfile,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

const updateEmployerProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      companyName,
      companyEmail,
      website,
      industry,
      location,
      description,
    } = req.body;

    const employerProfile = await employerModel.findOne({ userId });

    if (!employerProfile) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    if (
      !userId ||
      !companyName ||
      !companyEmail ||
      !website ||
      !industry ||
      !location ||
      !description
    ) {
      return res.status(400).json({
        status: "error",
        message: "Please fill in all the required fields",
      });
    }

    employerProfile.companyName = companyName;
    employerProfile.companyEmail = companyEmail;
    employerProfile.website = website;
    employerProfile.industry = industry;
    employerProfile.location = location;
    employerProfile.description = description;

    await employerProfile.save();

    res.status(200).json({
      status: "success",
      message: "Employer profile updated successfully",
      employerProfile,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong " + error.message,
    });
  }
};

module.exports = {
  createEmployerProfile,
  getEmployerProfile,
  updateEmployerProfile,
};
