
const Exam = require("../models/Exam");
const ExamAttempt = require("../models/ExamAttempt");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const notify = require("../utils/notify");

// GET ALL EXAMS
exports.listExams = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin"
    ? {}
    : { assignedTo: req.user._id };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  let query = Exam.find(filter)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name")
    .sort({ deadline: 1 });

  if (req.user.role !== "admin") {
    query = query.select("-questions.correctAnswer");
  }

  const exams = await query;
  res.json({ exams });
});

// GET SINGLE EXAM
exports.getExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name");

  if (!exam) {
    return res.status(404).json({ message: "Exam not found." });
  }

  if (
    req.user.role !== "admin" &&
    exam.assignedTo._id.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ message: "Access denied." });
  }

  const examData = exam.toObject();

  if (req.user.role !== "admin") {
    examData.questions = examData.questions.map(question => ({
      _id: question._id,
      question: question.question,
      options: question.options,
      marks: question.marks
    }));
  }

  res.json({ exam: examData });
});

// CREATE EXAM
exports.createExam = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    assignedTo,
    duration,
    totalMarks,
    passingMarks,
    questions,
    deadline
  } = req.body;

  if (
    !title || !description || !assignedTo ||
    !duration || !totalMarks ||
    passingMarks === undefined || !questions?.length || !deadline
  ) {
    return res.status(400).json({
      message: "Please provide all required exam details."
    });
  }

  const intern = await User.findOne({
    _id: assignedTo,
    role: "intern"
  });

  if (!intern) {
    return res.status(404).json({ message: "Intern not found." });
  }

  const questionMarks = questions.reduce(
    (sum, question) => sum + Number(question.marks || 0),
    0
  );

  if (questionMarks !== Number(totalMarks)) {
    return res.status(400).json({
      message: "Total question marks must equal total exam marks."
    });
  }

  if (Number(passingMarks) > Number(totalMarks)) {
    return res.status(400).json({
      message: "Passing marks cannot exceed total marks."
    });
  }

  const exam = await Exam.create({
    title,
    description,
    assignedTo,
    duration,
    totalMarks,
    passingMarks,
    questions,
    deadline,
    createdBy: req.user._id
  });

  await notify(
    intern._id,
    "New exam assigned",
    `You have been assigned an exam: ${title}`,
    "exam",
    "/exams"
  );

  res.status(201).json({ exam });
});

// UPDATE EXAM
exports.updateExam = asyncHandler(async (req, res) => {
  const allowed = [
    "title",
    "description",
    "assignedTo",
    "duration",
    "totalMarks",
    "passingMarks",
    "questions",
    "deadline",
    "status"
  ];

  const data = {};

  allowed.forEach(key => {
    if (req.body[key] !== undefined) {
      data[key] = req.body[key];
    }
  });

  if (data.assignedTo) {
    const intern = await User.findOne({
      _id: data.assignedTo,
      role: "intern"
    });

    if (!intern) {
      return res.status(404).json({ message: "Intern not found." });
    }
  }

  if (data.questions && data.totalMarks === undefined) {
    return res.status(400).json({
      message: "Provide totalMarks when updating questions."
    });
  }

  if (data.questions && data.totalMarks !== undefined) {
    const questionMarks = data.questions.reduce(
      (sum, question) => sum + Number(question.marks || 0),
      0
    );

    if (questionMarks !== Number(data.totalMarks)) {
      return res.status(400).json({
        message: "Total question marks must equal total exam marks."
      });
    }
  }

  const exam = await Exam.findByIdAndUpdate(
    req.params.id,
    data,
    { new: true, runValidators: true }
  ).populate("assignedTo", "name email");

  if (!exam) {
    return res.status(404).json({ message: "Exam not found." });
  }

  res.json({ exam });
});

// DELETE EXAM
exports.deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findByIdAndDelete(req.params.id);

  if (!exam) {
    return res.status(404).json({ message: "Exam not found." });
  }

  res.json({ message: "Exam deleted successfully." });
});

// START EXAM
exports.startExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);

  if (!exam) {
    return res.status(404).json({ message: "Exam not found." });
  }

  if (exam.assignedTo.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      message: "This exam is not assigned to you."
    });
  }

  if (exam.status === "completed") {
    return res.status(400).json({ message: "This exam is closed." });
  }

  if (new Date(exam.deadline).getTime() <= Date.now()) {
    return res.status(400).json({
      message: "The exam deadline has passed."
    });
  }

  let attempt = await ExamAttempt.findOne({
    exam: exam._id,
    intern: req.user._id
  });

  if (attempt) {
    if (attempt.status !== "in-progress") {
      return res.status(400).json({
        message: "You have already submitted this exam.",
        attempt
      });
    }

    const expiresAt = new Date(
      attempt.startedAt.getTime() + exam.duration * 60 * 1000
    );

    if (Date.now() >= expiresAt.getTime()) {
      attempt.status = "expired";
      attempt.submittedAt = new Date();
      await attempt.save();

      return res.status(400).json({
        message: "Your exam time has expired."
      });
    }
  } else {
    attempt = await ExamAttempt.create({
      exam: exam._id,
      intern: req.user._id,
      totalMarks: exam.totalMarks
    });
  }

  const questions = exam.questions.map(question => ({
    _id: question._id,
    question: question.question,
    options: question.options,
    marks: question.marks
  }));

  const expiresAt = new Date(
    attempt.startedAt.getTime() + exam.duration * 60 * 1000
  );

  res.json({
    message: "Exam started successfully.",
    attemptId: attempt._id,
    questions,
    duration: exam.duration,
    startedAt: attempt.startedAt,
    expiresAt
  });
});

// SUBMIT EXAM AND CALCULATE RESULT
exports.submitExam = asyncHandler(async (req, res) => {
  const { answers } = req.body;

  if (!Array.isArray(answers)) {
    return res.status(400).json({
      message: "Please provide your exam answers."
    });
  }

  const attempt = await ExamAttempt.findOne({
    _id: req.params.attemptId,
    intern: req.user._id
  });

  if (!attempt) {
    return res.status(404).json({
      message: "Exam attempt not found."
    });
  }

  if (attempt.status !== "in-progress") {
    return res.status(400).json({
      message: "This exam attempt is already closed."
    });
  }

  const exam = await Exam.findById(attempt.exam);

  if (!exam) {
    return res.status(404).json({ message: "Exam not found." });
  }

  const expiresAt =
    attempt.startedAt.getTime() + exam.duration * 60 * 1000;

  const timeExpired = Date.now() >= expiresAt;

  const answerMap = new Map();

  for (const answer of answers) {
    if (
      !Number.isInteger(answer.questionIndex) ||
      answer.questionIndex < 0 ||
      answer.questionIndex >= exam.questions.length ||
      answerMap.has(answer.questionIndex)
    ) {
      return res.status(400).json({
        message: "Invalid or duplicate answer submitted."
      });
    }

    const question = exam.questions[answer.questionIndex];

    if (
      answer.selectedOption !== "" &&
      !question.options.includes(answer.selectedOption)
    ) {
      return res.status(400).json({
        message: "An invalid answer option was submitted."
      });
    }

    answerMap.set(
      answer.questionIndex,
      answer.selectedOption || ""
    );
  }

  let score = 0;

  const savedAnswers = exam.questions.map((question, index) => {
    const selectedOption = timeExpired
      ? ""
      : answerMap.get(index) || "";

    if (selectedOption === question.correctAnswer) {
      score += Number(question.marks);
    }

    return {
      questionIndex: index,
      selectedOption
    };
  });

  attempt.answers = savedAnswers;
  attempt.score = score;
  attempt.status = timeExpired ? "expired" : "submitted";
  attempt.submittedAt = new Date();

  await attempt.save();

  res.json({
    message: timeExpired
      ? "Your time expired. Your answers have been recorded."
      : "Exam submitted successfully.",
    result: {
      score: attempt.score,
      totalMarks: attempt.totalMarks,
      percentage: Number(
        ((score / attempt.totalMarks) * 100).toFixed(2)
      ),
      status: attempt.status,
      passed: score >= exam.passingMarks
    }
  });
});

// ADMIN: GET ALL EXAM RESULTS
exports.getExamResults = asyncHandler(async (req, res) => {
  const results = await ExamAttempt.find({
    status: { $in: ["submitted", "expired"] }
  })
    .populate("exam", "title totalMarks passingMarks")
    .populate("intern", "name email")
    .sort({ submittedAt: -1 });

  res.json({
    success: true,
    count: results.length,
    results: results.map(attempt => ({
      _id: attempt._id,
      examTitle: attempt.exam?.title || "Deleted Exam",
      internName: attempt.intern?.name || "Deleted Intern",
      internEmail: attempt.intern?.email || "",
      score: attempt.score,
      totalMarks: attempt.totalMarks,
      percentage: attempt.totalMarks
        ? Number(
            ((attempt.score / attempt.totalMarks) * 100).toFixed(2)
          )
        : 0,
      passingMarks: attempt.exam?.passingMarks || 0,
      status: attempt.status,
      passed: attempt.score >= (attempt.exam?.passingMarks || 0),
      submittedAt: attempt.submittedAt
    }))
  });
});

// INTERN: GET PERSONAL EXAM RESULTS
exports.getMyExamResults = asyncHandler(async (req, res) => {
  if (req.user.role !== "intern") {
    return res.status(403).json({
      message: "Only interns can access personal exam results."
    });
  }

  const attempts = await ExamAttempt.find({
    intern: req.user._id,
    status: { $in: ["submitted", "expired"] }
  })
    .populate("exam", "title totalMarks passingMarks")
    .sort({ submittedAt: -1 });

  const results = attempts.map(attempt => {
    const passingMarks = attempt.exam?.passingMarks || 0;
    const score = attempt.score || 0;
    const totalMarks = attempt.totalMarks || 0;

    return {
      _id: attempt._id,
      examTitle: attempt.exam?.title || "Deleted Exam",
      score,
      totalMarks,
      passingMarks,
      percentage: totalMarks
        ? Number(((score / totalMarks) * 100).toFixed(2))
        : 0,
      status: attempt.status,
      passed: score >= passingMarks,
      submittedAt: attempt.submittedAt
    };
  });

  const totalAttempts = results.length;
  const passedExams = results.filter(result => result.passed).length;
  const failedExams = totalAttempts - passedExams;

  const averagePercentage = totalAttempts
    ? Number(
        (
          results.reduce((sum, result) => sum + result.percentage, 0) /
          totalAttempts
        ).toFixed(2)
      )
    : 0;

  res.json({
    success: true,
    stats: {
      totalAttempts,
      passedExams,
      failedExams,
      averagePercentage
    },
    results
  });
});
