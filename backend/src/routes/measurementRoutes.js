const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { getMeasurements } = require("../controllers/measurementController");

router.get("/", protect, getMeasurements);

module.exports = router;