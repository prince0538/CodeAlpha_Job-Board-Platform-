const userModel = require("../models/user");
const candidateModel = require("../models/candidate");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const validator = require("validator");

const register = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        status: "failed",
        message: "Please fill in all the required fields",
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: "failed",
        message: "Password must be at least 6 character long",
      });
    }

    const existingUser = await userModel.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        status: "failed",
        message: "User with this email already exits",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      fullName,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
    });

    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "2d" },
    );

    await newUser.save();

    if (newUser.role === "candidate") {
      const existingCandidate = await candidateModel.findOne({ user: newUser._id });

      if (!existingCandidate) {
        await candidateModel.create({ user: newUser._id });
      }
    }

    res.status(201).json({
      status: "success",
      message: "User registered successfully",
      token,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    (console.log(error.message),
      res.status(500).json({
        status: "failed",
        message: "Something went wrong" + error.message,
      }));
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Please fill in all the required fields",
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid email address",
      });
    }

    const existingUser = await userModel.findOne({
      email: email.toLowerCase(),
    });

    if (!existingUser) {
      return res.status(401).json({
        status: "error",
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        status: "error",
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      { id: existingUser._id, role: existingUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "2d" },
    );

    res.status(200).json({
      status: "success",
      message: "Login successful",
      token,
      user: {
        id: existingUser._id,
        fullName: existingUser.fullName,
        email: existingUser.email,
        role: existingUser.role,
      },
    });
  } catch (error) {
    (console.log(error.message),
      res.status(500).json({
        status: "error",
        message: "Something went wrong" + error.message,
      }));
  }
};

const getAllUsers = async (req, res) => {
  try {
    const allUsers = await userModel.find()

    res.status(200).json({
      status: "success",
      message: "User's retrieved successfully",
      data: allUsers
    })
  } catch (error) {
    (console.log(error.message),
      res.status(500).json({
        status: "error",
        message: "Something went wrong" + error.message,
      }));
  }
};

module.exports = {
  getAllUsers,
  register,
  login,
};
