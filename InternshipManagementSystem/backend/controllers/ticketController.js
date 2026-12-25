const Ticket = require("../models/Ticket");
const asyncHandler = require("express-async-handler");

exports.getTickets = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === "intern") {
    filter.createdBy = req.user._id;
  }

  const tickets = await Ticket.find(filter)
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    tickets
  });
});

exports.createTicket = asyncHandler(async (req, res) => {
  const { subject, description, category, priority } = req.body;

  if (!subject || !description) {
    return res.status(400).json({
      message: "Subject and description are required."
    });
  }

  const ticket = await Ticket.create({
    subject,
    description,
    category,
    priority,
    createdBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: "Support ticket created successfully.",
    ticket
  });
});

exports.updateTicket = asyncHandler(async (req, res) => {
  const { status, priority, assignedTo } = req.body;

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({
      message: "Ticket not found."
    });
  }

  if (status) ticket.status = status;
  if (priority) ticket.priority = priority;
  if (assignedTo !== undefined) {
    ticket.assignedTo = assignedTo || null;
  }

  await ticket.save();

  res.json({
    success: true,
    message: "Ticket updated successfully.",
    ticket
  });
});

exports.addReply = asyncHandler(async (req, res) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({
      message: "Reply message is required."
    });
  }

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({
      message: "Ticket not found."
    });
  }

  const isAdmin = req.user.role === "admin";
  const isOwner = ticket.createdBy.toString() === req.user._id.toString();

  if (!isAdmin && !isOwner) {
    return res.status(403).json({
      message: "You cannot reply to this ticket."
    });
  }

  ticket.replies.push({
    message: message.trim(),
    sender: req.user._id
  });

  await ticket.save();

  res.json({
    success: true,
    message: "Reply added successfully.",
    ticket
  });
});

exports.deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({
      message: "Ticket not found."
    });
  }

  await ticket.deleteOne();

  res.json({
    success: true,
    message: "Ticket deleted successfully."
  });
});