const router = require("express").Router();
const c = require("../controllers/submissionController");
const { protect, adminOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");
router.use(protect);
router.get("/", c.listSubmissions);
router.post("/", upload.single("file"), c.createSubmission);
router.patch("/:id/review", adminOnly, c.reviewSubmission);
module.exports = router;
