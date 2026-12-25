const mongoose = require("mongoose");
const submissionSchema = new mongoose.Schema({
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
  intern: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, required: true, trim: true },
  file: {
    filename: String, originalName: String, path: String,
    mimetype: String, size: Number
  },
  status: { type: String, enum: ["submitted", "revision", "approved", "rejected"], default: "submitted" },
  feedback: { type: String, default: "" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  reviewedAt: Date
}, { timestamps: true });
module.exports = mongoose.model("Submission", submissionSchema);
