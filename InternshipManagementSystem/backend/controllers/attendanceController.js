
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

exports.getAttendance = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === "intern") {
    filter.intern = req.user._id;
  } else {
    if (req.query.intern) filter.intern = req.query.intern;

    if (req.query.date) {
      const start = new Date(`${req.query.date}T00:00:00.000Z`);
      const end = new Date(`${req.query.date}T23:59:59.999Z`);
      filter.date = { $gte: start, $lte: end };
    }
  }

  const records = await Attendance.find(filter)
    .populate("intern", "name email")
    .populate("markedBy", "name")
    .sort({ date: -1 });

  res.json({ records });
});

exports.markAttendance = asyncHandler(async (req, res) => {
  const { intern, date, status, remarks } = req.body;

  if (!intern || !date || !status) {
    return res.status(400).json({
      message: "Intern, date and status are required."
    });
  }

  if (!["present", "absent", "late"].includes(status)) {
    return res.status(400).json({
      message: "Invalid attendance status."
    });
  }

  const user = await User.findOne({ _id: intern, role: "intern" });

  if (!user) {
    return res.status(404).json({ message: "Intern not found." });
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ message: "Invalid date." });
  }

  parsedDate.setUTCHours(0, 0, 0, 0);

  const record = await Attendance.findOneAndUpdate(
    { intern, date: parsedDate },
    {
      intern,
      date: parsedDate,
      status,
      remarks: remarks || "",
      markedBy: req.user._id
    },
    { new: true, upsert: true, runValidators: true }
  )
    .populate("intern", "name email")
    .populate("markedBy", "name");

  res.status(200).json({
    message: "Attendance saved successfully.",
    record
  });
});


exports.getAttendanceStats = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === "intern") {
    filter.intern = req.user._id;
  } else if (req.query.intern) {
    filter.intern = req.query.intern;
  }

  const records = await Attendance.find(filter);

  const total = records.length;
  const present = records.filter(r => r.status === "present").length;
  const absent = records.filter(r => r.status === "absent").length;
  const late = records.filter(r => r.status === "late").length;

  res.json({
    total,
    present,
    absent,
    late,
    percentage: total
      ? Number(((present + late) / total * 100).toFixed(2))
      : 0
  });
});
