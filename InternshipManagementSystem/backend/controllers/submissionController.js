const Submission = require("../models/Submission");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");
const notify = require("../utils/notify");

exports.listSubmissions = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { intern: req.user._id };
  const submissions = await Submission.find(filter).populate("task", "title deadline").populate("intern", "name email").populate("reviewedBy", "name").sort({ createdAt: -1 });
  res.json({ submissions });
});

exports.createSubmission = asyncHandler(async (req, res) => {
  const { taskId, message } = req.body;
  if (!taskId || !message) return res.status(400).json({ message: "Task and submission description are required." });
  const task = await Task.findOne({ _id: taskId, assignedTo: req.user._id });
  if (!task) return res.status(404).json({ message: "Assigned task not found." });
  if (task.status === "approved") return res.status(400).json({ message: "This task is already approved." });
  const file = req.file ? {
    filename: req.file.filename, originalName: req.file.originalname,
    path: req.file.filename, mimetype: req.file.mimetype, size: req.file.size
  } : undefined;
  const submission = await Submission.create({
    task: task._id, intern: req.user._id, message, file, status: "submitted"
  });
  task.status = "submitted";
  await task.save();
  res.status(201).json({ submission, message: "Work submitted successfully." });
});

exports.reviewSubmission = asyncHandler(async (req, res) => {
  const { status, feedback = "" } = req.body;
  if (!["approved", "revision", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid review status." });
  const submission = await Submission.findById(req.params.id).populate("task");
  if (!submission) return res.status(404).json({ message: "Submission not found." });
  submission.status = status;
  submission.feedback = feedback;
  submission.reviewedBy = req.user._id;
  submission.reviewedAt = new Date();
  await submission.save();
  submission.task.status = status;
  await submission.task.save();
  await notify(submission.intern, "Submission reviewed", `Your submission for "${submission.task.title}" was ${status}. ${feedback}`, "feedback", "/tasks");
  res.json({ submission, message: "Submission reviewed." });
});
