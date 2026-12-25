const Room = require("../models/Room");
const Device = require("../models/Device");

// 1. Créer une salle (ADMIN uniquement)
const createRoom = async (req, res) => {
    try {
        const {
            name,
            description,
            temperatureThreshold,
            humidityThreshold
        } = req.body || {};

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Le nom de la salle est obligatoire."
            });
        }

        const room = await Room.create({
            name: name.trim(),
            description,
            temperatureThreshold,
            humidityThreshold
        });

        return res.status(201).json({
            message: "Salle créée avec succès !",
            room
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la création de la salle.",
            error: error.message
        });
    }
};

// 2. Afficher les salles accessibles
const getRooms = async (req, res) => {
    try {
        let filter = {};

        if (req.user.role !== "ADMIN") {
            const roomIds = await Device.distinct("room", {
                owner: req.user.id
            });

            filter = {
                _id: { $in: roomIds }
            };
        }

        const rooms = await Room.find(filter)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: rooms.length,
            rooms
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération des salles.",
            error: error.message
        });
    }
};

// 3. Afficher une salle par ID
const getRoomById = async (req, res) => {
    try {
        if (req.user.role !== "ADMIN") {
            const hasAccess = await Device.exists({
                room: req.params.id,
                owner: req.user.id
            });

            if (!hasAccess) {
                return res.status(404).json({
                    message: "Salle introuvable ou accès refusé."
                });
            }
        }

        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Salle introuvable."
            });
        }

        return res.status(200).json({ room });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération de la salle.",
            error: error.message
        });
    }
};

// 4. Modifier une salle (ADMIN uniquement)
const updateRoom = async (req, res) => {
    try {
        const room = await Room.findByIdAndUpdate(
            req.params.id,
            { $set: req.body || {} },
            { new: true, runValidators: true }
        );

        if (!room) {
            return res.status(404).json({
                message: "Salle introuvable."
            });
        }

        return res.status(200).json({
            message: "Salle modifiée avec succès !",
            room
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la modification.",
            error: error.message
        });
    }
};

// 5. Supprimer une salle (ADMIN uniquement)
const deleteRoom = async (req, res) => {
    try {
        // Empêcher la suppression d'une salle qui contient des appareils
        const hasDevices = await Device.exists({
            room: req.params.id
        });

        if (hasDevices) {
            return res.status(409).json({
                message: "Impossible de supprimer cette salle : des appareils y sont associés."
            });
        }

        const room = await Room.findByIdAndDelete(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Salle introuvable."
            });
        }

        return res.status(200).json({
            message: "Salle supprimée avec succès !"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la suppression.",
            error: error.message
        });
    }
};

module.exports = {
    createRoom,
    getRooms,
    getRoomById,
    updateRoom,
    deleteRoom
};