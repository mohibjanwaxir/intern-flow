
const mongoose = require("mongoose");

const projectUpdateSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
    trim: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    required: true
  },

  objectives: [{
    type: String,
    trim: true
  }],

  teamMembers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },

  status: {
    type: String,
    enum: ["planned", "in-progress", "completed", "on-hold"],
    default: "planned"
  },

  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },

  deadline: {
    type: Date,
    required: true
  },

  updates: [projectUpdateSchema]

}, { timestamps: true });

module.exports = mongoose.model("Project", projectSchema);
