const Device = require("../models/Device");
const Room = require("../models/Room");

// 1. Ajouter un appareil
const createDevice = async (req, res) => {
    try {
        const { name, deviceId, type, room } = req.body || {};

        if (!name || !deviceId || !type || !room) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires."
            });
        }

        const existingRoom = await Room.findById(room);

        if (!existingRoom) {
            return res.status(404).json({
                message: "Salle introuvable."
            });
        }

        const device = await Device.create({
            name,
            deviceId,
            type,
            room,
            owner: req.user.id
        });

        return res.status(201).json({
            message: "Appareil ajouté avec succès !",
            device
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Cet identifiant d'appareil existe déjà."
            });
        }

        return res.status(500).json({
            message: "Erreur lors de l'ajout de l'appareil.",
            error: error.message
        });
    }
};

// 2. Récupérer les appareils
const getDevices = async (req, res) => {
    try {
        const filter = req.user.role === "ADMIN"
            ? {}
            : { owner: req.user.id };

        const devices = await Device.find(filter)
            .populate("room")
            .populate("owner", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Liste des appareils",
            count: devices.length,
            devices
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération des appareils.",
            error: error.message
        });
    }
};

// 3. Récupérer un appareil par ID
const getDeviceById = async (req, res) => {
    try {
        const filter = req.user.role === "ADMIN"
            ? { _id: req.params.id }
            : {
                _id: req.params.id,
                owner: req.user.id
            };

        const device = await Device.findOne(filter)
            .populate("room")
            .populate("owner", "name email");

        if (!device) {
            return res.status(404).json({
                message: "Appareil introuvable ou accès refusé."
            });
        }

        return res.status(200).json({ device });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération.",
            error: error.message
        });
    }
};

// 4. Modifier un appareil
const updateDevice = async (req, res) => {
    try {
        const body = req.body || {};

        // Interdire la modification du propriétaire
        if (Object.prototype.hasOwnProperty.call(body, "owner")) {
            return res.status(403).json({
                message: "La modification du propriétaire est interdite."
            });
        }

        const filter = req.user.role === "ADMIN"
            ? { _id: req.params.id }
            : {
                _id: req.params.id,
                owner: req.user.id
            };

        let updates = {};

        if (req.user.role === "ADMIN") {
            const allowedFields = [
                "name",
                "deviceId",
                "type",
                "room",
                "isActive"
            ];

            allowedFields.forEach(field => {
                if (body[field] !== undefined) {
                    updates[field] = body[field];
                }
            });
        } else {
            // USER peut modifier uniquement le nom et isActive
            const allowedFields = ["name", "isActive"];

            allowedFields.forEach(field => {
                if (body[field] !== undefined) {
                    updates[field] = body[field];
                }
            });
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Aucun champ autorisé à modifier."
            });
        }

        if (updates.room) {
            const existingRoom = await Room.findById(updates.room);

            if (!existingRoom) {
                return res.status(404).json({
                    message: "La nouvelle salle est introuvable."
                });
            }
        }

        const device = await Device.findOneAndUpdate(
            filter,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("room")
            .populate("owner", "name email");

        if (!device) {
            return res.status(404).json({
                message: "Appareil introuvable ou accès refusé."
            });
        }

        return res.status(200).json({
            message: "Appareil modifié avec succès.",
            device
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la modification de l'appareil.",
            error: error.message
        });
    }
};

module.exports = {
    createDevice,
    getDevices,
    getDeviceById,
    updateDevice
};