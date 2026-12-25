const router = require("express").Router();

const {
  createPayment,
  completeTestPayment,
  getMyPayments,
  getAllPayments
} = require("../controllers/paymentController");

const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

// Intern payment routes
router.post("/", createPayment);
router.get("/my-payments", getMyPayments);
router.put("/:id/complete-test", completeTestPayment);

// Admin payment route
router.get("/all", adminOnly, getAllPayments);

module.exports = router;