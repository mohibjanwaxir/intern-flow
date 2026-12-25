const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");
const notify = require("../utils/notify");

exports.listUsers = asyncHandler(async (req, res) => {
  const q = (req.query.search || "").trim();
  const filter = { role: "intern" };
  if (q) filter.$or = [{ name: new RegExp(q, "i") }, { email: new RegExp(q, "i") }, { department: new RegExp(q, "i") }];
  const users = await User.find(filter).sort({ createdAt: -1 }).select("-password");
  res.json({ users });
});

exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, university, department, skills, startDate, endDate } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
  if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: "Email already exists." });
  const user = await User.create({
    name, email, password: await bcrypt.hash(password, 12), role: "intern",
    phone, university, department,
    skills: Array.isArray(skills) ? skills : (skills || "").split(",").map(s => s.trim()).filter(Boolean),
    startDate: startDate || undefined, endDate: endDate || undefined
  });
  await notify(user._id, "Welcome to InternFlow", "Your intern account has been created. You can now sign in.", "system");
  res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, message: "Intern created." });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const allowed = ["name", "phone", "university", "department", "skills", "startDate", "endDate", "status"];
  const data = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) data[k] = req.body[k]; });
  if (typeof data.skills === "string") data.skills = data.skills.split(",").map(s => s.trim()).filter(Boolean);
  const user = await User.findOneAndUpdate({ _id: req.params.id, role: "intern" }, data, { new: true, runValidators: true }).select("-password");
  if (!user) return res.status(404).json({ message: "Intern not found." });
  res.json({ user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findOneAndDelete({ _id: req.params.id, role: "intern" });
  if (!user) return res.status(404).json({ message: "Intern not found." });
  await Task.deleteMany({ assignedTo: user._id });
  res.json({ message: "Intern and their assigned tasks deleted." });
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: "intern" }).select("-password");
  if (!user) return res.status(404).json({ message: "Intern not found." });
  const tasks = await Task.find({ assignedTo: user._id }).sort({ deadline: 1 });
  res.json({ user, tasks });
});
