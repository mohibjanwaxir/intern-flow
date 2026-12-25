
const router = require("express").Router();

const c = require("../controllers/attendanceController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

router.get("/", c.getAttendance);
router.get("/stats", c.getAttendanceStats);
router.post("/", adminOnly, c.markAttendance);

module.exports = router;
