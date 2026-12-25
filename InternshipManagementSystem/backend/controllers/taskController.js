const Task = require("../models/Task");
const User = require("../models/User");
const Submission = require("../models/Submission");
const asyncHandler = require("../utils/asyncHandler");
const notify = require("../utils/notify");

exports.listTasks = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { assignedTo: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const tasks = await Task.find(filter).populate("assignedTo", "name email").populate("createdBy", "name").sort({ deadline: 1 });
  res.json({ tasks });
});

exports.createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, deadline, priority, category } = req.body;
  if (!title || !description || !assignedTo || !deadline) return res.status(400).json({ message: "Title, description, intern and deadline are required." });
  const intern = await User.findOne({ _id: assignedTo, role: "intern" });
  if (!intern) return res.status(404).json({ message: "Intern not found." });
  const task = await Task.create({ title, description, assignedTo, deadline, priority, category, createdBy: req.user._id });
  await notify(intern._id, "New task assigned", `You have been assigned: ${title}`, "task", "/tasks");
  res.status(201).json({ task: await task.populate("assignedTo", "name email") });
});

exports.updateTask = asyncHandler(async (req, res) => {
  const allowed = ["title", "description", "assignedTo", "deadline", "priority", "category", "status"];
  const data = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) data[k] = req.body[k]; });
  const task = await Task.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).populate("assignedTo", "name email");
  if (!task) return res.status(404).json({ message: "Task not found." });
  res.json({ task });
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found." });
  await Submission.deleteMany({ task: task._id });
  res.json({ message: "Task deleted." });
});

exports.getProgress = asyncHandler(async (req, res) => {
  const userId = req.user.role === "admin" && req.params.userId ? req.params.userId : req.user._id;
  const filter = { assignedTo: userId };
  const total = await Task.countDocuments(filter);
  const approved = await Task.countDocuments({ ...filter, status: "approved" });
  const submitted = await Task.countDocuments({ ...filter, status: "submitted" });
  const inProgress = await Task.countDocuments({ ...filter, status: "in-progress" });
  const overdue = await Task.countDocuments({ ...filter, deadline: { $lt: new Date() }, status: { $nin: ["approved"] } });
  res.json({ total, approved, submitted, inProgress, overdue, percentage: total ? Math.round(approved / total * 100) : 0 });
});
