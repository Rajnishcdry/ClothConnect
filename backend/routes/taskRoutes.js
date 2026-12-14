// backend/routes/taskRoutes.js
const express = require("express");
const router = express.Router();
const {
  createTask,
  getAvailableTasks,
  getMyTasks,
  getNGOTasks,
  acceptTask,
  completeTask,
  deleteTask,
} = require("../controllers/taskController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// NGO routes
router.post("/", protect, authorizeRoles("ngo"), createTask);
router.get("/ngo-tasks", protect, authorizeRoles("ngo"), getNGOTasks);
router.delete("/:id", protect, authorizeRoles("ngo"), deleteTask);

// Volunteer routes
router.get(
  "/available",
  protect,
  authorizeRoles("volunteer"),
  getAvailableTasks,
);
router.get("/my-tasks", protect, authorizeRoles("volunteer"), getMyTasks);
router.put("/:id/accept", protect, authorizeRoles("volunteer"), acceptTask);
router.put("/:id/complete", protect, authorizeRoles("volunteer"), completeTask);

module.exports = router;
