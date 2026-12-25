const User = require("../models/User");
const Task = require("../models/Task");
const Submission = require("../models/Submission");
const asyncHandler = require("../utils/asyncHandler");

exports.adminDashboard = asyncHandler(async (_req, res) => {
  const [totalInterns, activeInterns, totalTasks, pendingTasks, approvedTasks, pendingReviews, recentTasks] = await Promise.all([
    User.countDocuments({ role: "intern" }),
    User.countDocuments({ role: "intern", status: "active" }),
    Task.countDocuments(),
    Task.countDocuments({ status: { $in: ["assigned", "in-progress", "revision"] } }),
    Task.countDocuments({ status: "approved" }),
    Submission.countDocuments({ status: "submitted" }),
    Task.find().populate("assignedTo", "name").sort({ createdAt: -1 }).limit(6)
  ]);
  res.json({ stats: { totalInterns, activeInterns, totalTasks, pendingTasks, approvedTasks, pendingReviews }, recentTasks });
});

exports.internDashboard = asyncHandler(async (req, res) => {
  const filter = { assignedTo: req.user._id };
  const [totalTasks, approvedTasks, pendingTasks, tasks] = await Promise.all([
    Task.countDocuments(filter),
    Task.countDocuments({ ...filter, status: "approved" }),
    Task.countDocuments({ ...filter, status: { $in: ["assigned", "in-progress", "revision"] } }),
    Task.find(filter).sort({ deadline: 1 }).limit(8)
  ]);
  res.json({ stats: { totalTasks, approvedTasks, pendingTasks, percentage: totalTasks ? Math.round(approvedTasks / totalTasks * 100) : 0 }, tasks });
});
