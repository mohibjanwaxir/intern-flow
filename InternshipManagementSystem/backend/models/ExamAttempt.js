
const mongoose = require("mongoose");

const examAttemptSchema = new mongoose.Schema(
  {
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true
    },
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    answers: [
      {
        questionIndex: {
          type: Number,
          required: true
        },
        selectedOption: {
          type: String,
          default: ""
        }
      }
    ],
    score: {
      type: Number,
      default: 0
    },
    totalMarks: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ["in-progress", "submitted", "expired"],
      default: "in-progress"
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    submittedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

examAttemptSchema.index(
  { exam: 1, intern: 1 },
  { unique: true }
);

module.exports = mongoose.model("ExamAttempt", examAttemptSchema);
