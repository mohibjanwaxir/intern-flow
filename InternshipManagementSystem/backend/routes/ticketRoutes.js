const router = require("express").Router();

const c = require("../controllers/ticketController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

router.get("/", c.getTickets);
router.post("/", c.createTicket);
router.put("/:id", adminOnly, c.updateTicket);
router.post("/:id/replies", c.addReply);
router.delete("/:id", adminOnly, c.deleteTicket);

module.exports = router;