const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    phone: String,

    address: String,

    education: String,

    experience: String,

    skills: [
      {
        type: String,
      },
    ],

    resume: String,
  },
  {
    timestamps: true,
  }
);

const candidateModel = mongoose.models.Candidate || mongoose.model("Candidate", candidateSchema);

module.exports = candidateModel;
