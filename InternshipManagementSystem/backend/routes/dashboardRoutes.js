const router = require("express").Router();
const c = require("../controllers/dashboardController");
const { protect, adminOnly } = require("../middleware/auth");
router.use(protect);
router.get("/admin", adminOnly, c.adminDashboard);
router.get("/intern", c.internDashboard);
module.exports = router;
