const mongoose = require("mongoose");

const employerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    companyEmail: {
      type: String,
      required: true,
    },
    website: String,
    industry: String,
    location: String,
    description: String,
    logo: String,
  },
  { timestamps: true },
);

const employerModel = mongoose.models.Employer || mongoose.model("Employer", employerSchema);

module.exports = employerModel;
