const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  createReminder,
  getReminders,
  deleteReminder,
  snoozeReminder,
} = require("../controllers/reminderController");

router.post("/", protect, createReminder);
router.get("/", protect, getReminders);
router.delete("/:id", protect, deleteReminder);
router.post("/:id/snooze", protect, snoozeReminder);

module.exports = router;
