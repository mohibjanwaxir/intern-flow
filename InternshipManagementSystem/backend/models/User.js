const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["admin", "intern"], default: "intern" },
  phone: { type: String, default: "" },
  university: { type: String, default: "" },
  department: { type: String, default: "" },
  skills: [{ type: String }],
  startDate: { type: Date },
  endDate: { type: Date },
  status: { type: String, enum: ["active", "completed", "paused"], default: "active" },
  avatarColor: { type: String, default: "#7c3aed" }
}, { timestamps: true });
module.exports = mongoose.model("User", userSchema);
