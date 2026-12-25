const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getAlerts,
    getActiveAlerts,
    markAlertAsRead
} = require("../controllers/alertController");

router.use(protect);

// ADMIN et USER : le controller filtre selon le propriétaire
router.get("/", getAlerts);
router.get("/active", getActiveAlerts);
router.patch("/:id/read", markAlertAsRead);

module.exports = router;