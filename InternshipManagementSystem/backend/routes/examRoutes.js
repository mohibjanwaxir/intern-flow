
const router = require("express").Router();

const c = require("../controllers/examController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

// View exams
router.get("/", c.listExams);

// Admin exam results
router.get("/results", adminOnly, c.getExamResults);

// Intern personal exam results
router.get("/my-results", c.getMyExamResults);

// Get single exam
router.get("/:id", c.getExam);

// Intern exam attempts
router.post("/:id/start", c.startExam);
router.post("/attempts/:attemptId/submit", c.submitExam);

// Admin exam management
router.post("/", adminOnly, c.createExam);
router.put("/:id", adminOnly, c.updateExam);
router.delete("/:id", adminOnly, c.deleteExam);

module.exports = router;
