const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        required: true
    },
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    resume: {
        type: String,
        required: true
    },
    coverLetter: {
        type: String
    },
    status: {
        type: String,
        enum: ["Pending", "Reviewed", "Shortlisted", "Interview", "Accepted", "Rejected"],
        default: "Pending"
    }
}, { timestamps: true })

const applicationModel = mongoose.models.Application || mongoose.model('Application', applicationSchema)

module.exports = applicationModel