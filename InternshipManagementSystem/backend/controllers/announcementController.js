
const Announcement = require("../models/Announcement");
const asyncHandler = require("../utils/asyncHandler");

exports.getAnnouncements = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin"
    ? {}
    : { audience: { $in: ["all", "interns"] } };

  const announcements = await Announcement.find(filter)
    .populate("createdBy", "name")
    .sort({ createdAt: -1 });

  res.json({ announcements });
});

exports.createAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, priority, audience } = req.body;

  if (!title?.trim() || !message?.trim()) {
    return res.status(400).json({
      message: "Title and message are required."
    });
  }

  const announcement = await Announcement.create({
    title,
    message,
    priority,
    audience,
    createdBy: req.user._id
  });

  const populatedAnnouncement = await announcement.populate(
    "createdBy",
    "name"
  );

  res.status(201).json({
    message: "Announcement created successfully.",
    announcement: populatedAnnouncement
  });
});

exports.updateAnnouncement = asyncHandler(async (req, res) => {
  const allowed = ["title", "message", "priority", "audience"];
  const data = {};

  allowed.forEach(key => {
    if (req.body[key] !== undefined) {
      data[key] = req.body[key];
    }
  });

  const announcement = await Announcement.findByIdAndUpdate(
    req.params.id,
    data,
    { new: true, runValidators: true }
  ).populate("createdBy", "name");

  if (!announcement) {
    return res.status(404).json({
      message: "Announcement not found."
    });
  }

  res.json({
    message: "Announcement updated successfully.",
    announcement
  });
});

exports.deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndDelete(
    req.params.id
  );

  if (!announcement) {
    return res.status(404).json({
      message: "Announcement not found."
    });
  }

  res.json({
    message: "Announcement deleted successfully."
  });
});
