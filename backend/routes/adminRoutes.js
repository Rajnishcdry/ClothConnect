// backend/routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getPendingNGOs,
  getPendingVolunteers,
  approveUser,
  rejectUser,
  deactivateUser,
  getStats,
} = require("../controllers/adminController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// All routes are protected — must be logged in as admin

// GET /api/admin/stats — platform statistics
router.get("/stats", protect, authorizeRoles("admin"), getStats);

// GET /api/admin/pending-ngos — NGOs waiting for approval
router.get("/pending-ngos", protect, authorizeRoles("admin"), getPendingNGOs);

// GET /api/admin/pending-volunteers — volunteers waiting for approval
router.get(
  "/pending-volunteers",
  protect,
  authorizeRoles("admin"),
  getPendingVolunteers,
);

// GET /api/admin/all-users — all users for the tabs in admin dashboard
// This is what AdminDashboard.js calls
router.get("/all-users", protect, authorizeRoles("admin"), getAllUsers);

// GET /api/admin/users — same as all-users (kept for backwards compatibility)
router.get("/users", protect, authorizeRoles("admin"), getAllUsers);

// PUT /api/admin/approve/:userId — approve NGO or volunteer
router.put("/approve/:userId", protect, authorizeRoles("admin"), approveUser);

// PUT /api/admin/reject/:userId — reject and delete NGO or volunteer
router.put("/reject/:userId", protect, authorizeRoles("admin"), rejectUser);

// PUT /api/admin/deactivate/:userId — deactivate any user
router.put(
  "/deactivate/:userId",
  protect,
  authorizeRoles("admin"),
  deactivateUser,
);

module.exports = router;
