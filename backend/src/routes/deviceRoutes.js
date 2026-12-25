const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createDevice,
    getDevices,
    getDeviceById,
    updateDevice
} = require("../controllers/deviceController");

// Toutes les routes nécessitent une authentification
router.use(protect);

// ADMIN et USER
router.post("/", createDevice);
router.get("/", getDevices);
router.get("/:id", getDeviceById);
router.put("/:id", updateDevice);

module.exports = router;