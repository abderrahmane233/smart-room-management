const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
    createRoom,
    getRooms,
    getRoomById,
    updateRoom,
    deleteRoom
} = require("../controllers/roomController");

// Toutes les routes nécessitent une connexion
router.use(protect);

// ADMIN et USER peuvent consulter les salles accessibles
router.get("/", getRooms);
router.get("/:id", getRoomById);

// ADMIN uniquement pour les modifications
router.post("/", admin, createRoom);
router.put("/:id", admin, updateRoom);
router.delete("/:id", admin, deleteRoom);

module.exports = router;