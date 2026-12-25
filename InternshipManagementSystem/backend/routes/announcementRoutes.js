
const router = require("express").Router();

const c = require("../controllers/announcementController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

router.get("/", c.getAnnouncements);
router.post("/", adminOnly, c.createAnnouncement);
router.put("/:id", adminOnly, c.updateAnnouncement);
router.delete("/:id", adminOnly, c.deleteAnnouncement);

module.exports = router;
