
const router = require("express").Router();

const c = require("../controllers/projectController");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

// View projects
router.get("/", c.listProjects);

// Create project (Admin)
router.post("/", adminOnly, c.createProject);

// View single project
router.get("/:id", c.getProject);

// Update project (Admin)
router.put("/:id", adminOnly, c.updateProject);

// Delete project (Admin)
router.delete("/:id", adminOnly, c.deleteProject);

// Add project update
router.post("/:id/updates", c.addProjectUpdate);

module.exports = router;
