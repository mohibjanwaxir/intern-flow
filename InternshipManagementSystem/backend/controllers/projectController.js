
const Project = require("../models/Project");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const notify = require("../utils/notify");

exports.listProjects = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin"
    ? {}
    : { teamMembers: req.user._id };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const projects = await Project.find(filter)
    .populate("teamMembers", "name email")
    .populate("createdBy", "name")
    .populate("updates.updatedBy", "name")
    .sort({ deadline: 1 });

  res.json({ projects });
});

exports.getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate("teamMembers", "name email")
    .populate("createdBy", "name")
    .populate("updates.updatedBy", "name");

  if (!project) {
    return res.status(404).json({ message: "Project not found." });
  }

  if (
    req.user.role !== "admin" &&
    !project.teamMembers.some(member =>
      member._id.equals(req.user._id)
    )
  ) {
    return res.status(403).json({ message: "Access denied." });
  }

  res.json({ project });
});

exports.createProject = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    objectives,
    teamMembers,
    deadline,
    priority
  } = req.body;

  if (!title || !description || !deadline || !teamMembers?.length) {
    return res.status(400).json({
      message: "Title, description, deadline and team members are required."
    });
  }

  const members = await User.find({
    _id: { $in: teamMembers },
    role: "intern"
  }).select("_id");

  if (members.length !== new Set(teamMembers.map(String)).size) {
    return res.status(400).json({
      message: "One or more selected interns are invalid."
    });
  }

  const project = await Project.create({
    title,
    description,
    objectives: objectives || [],
    teamMembers: members.map(member => member._id),
    deadline,
    priority,
    createdBy: req.user._id
  });

  await Promise.all(
    members.map(member =>
      notify(
        member._id,
        "New project assigned",
        `You have been assigned to: ${title}`,
        "project",
        "/projects"
      )
    )
  );

  res.status(201).json({
    project: await project
      .populate("teamMembers", "name email")
  });
});

exports.updateProject = asyncHandler(async (req, res) => {
  const allowed = [
    "title",
    "description",
    "objectives",
    "teamMembers",
    "deadline",
    "priority",
    "status",
    "progress"
  ];

  const data = {};

  allowed.forEach(key => {
    if (req.body[key] !== undefined) {
      data[key] = req.body[key];
    }
  });

  if (data.teamMembers) {
    const ids = [...new Set(data.teamMembers.map(String))];

    const members = await User.find({
      _id: { $in: ids },
      role: "intern"
    }).select("_id");

    if (members.length !== ids.length) {
      return res.status(400).json({
        message: "One or more selected interns are invalid."
      });
    }

    data.teamMembers = members.map(member => member._id);
  }

  const project = await Project.findByIdAndUpdate(
    req.params.id,
    data,
    { new: true, runValidators: true }
  )
    .populate("teamMembers", "name email")
    .populate("createdBy", "name");

  if (!project) {
    return res.status(404).json({ message: "Project not found." });
  }

  res.json({ project });
});

exports.deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);

  if (!project) {
    return res.status(404).json({ message: "Project not found." });
  }

  res.json({ message: "Project deleted successfully." });
});

exports.addProjectUpdate = asyncHandler(async (req, res) => {
  const { message } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({
      message: "Update message is required."
    });
  }

  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ message: "Project not found." });
  }

  if (
    req.user.role !== "admin" &&
    !project.teamMembers.some(member =>
      member.equals(req.user._id)
    )
  ) {
    return res.status(403).json({ message: "Access denied." });
  }

  project.updates.push({
    message: message.trim(),
    updatedBy: req.user._id
  });

  await project.save();

  res.status(201).json({
    message: "Project update added.",
    project
  });
});
